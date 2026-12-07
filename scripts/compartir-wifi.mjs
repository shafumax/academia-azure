import { createServer, request } from "node:http";
import { BlockList } from "node:net";
import { networkInterfaces } from "node:os";

const name = process.argv[2] ?? "Wi-Fi";
const wifi = networkInterfaces()[name]?.find((ip) => ip.family === "IPv4" && !ip.internal && ip.cidr);
if (!wifi) throw new Error(`No se encontró una dirección IPv4 en la interfaz ${name}.`);

const port = Number(process.env.ACADEMIA_PORT ?? 8094);
const host = `${wifi.address}:${port}`;
const allowed = new BlockList();
allowed.addSubnet(wifi.address, Number(wifi.cidr.split("/")[1]), "ipv4");

const server = createServer((incoming, outgoing) => {
  if (!allowed.check(incoming.socket.remoteAddress, "ipv4") || incoming.headers.host !== host) {
    outgoing.writeHead(403).end();
    return;
  }
  const upstream = request({
    hostname: "127.0.0.1",
    port,
    path: incoming.url,
    method: incoming.method,
    headers: incoming.headers,
  }, (response) => {
    outgoing.writeHead(response.statusCode, response.headers);
    response.on("error", () => outgoing.destroy());
    response.pipe(outgoing);
  });
  upstream.on("error", () => {
    if (outgoing.headersSent) return outgoing.destroy();
    outgoing.writeHead(502, { "Content-Type": "text/plain; charset=utf-8" })
      .end("No se pudo conectar con el aula. Comprobá Docker Compose en la PC.");
  });
  outgoing.on("close", () => upstream.destroy());
  incoming.pipe(upstream);
});

server.listen(port, wifi.address, () => console.log(`Abrí http://${host} desde el mismo Wi-Fi.`));

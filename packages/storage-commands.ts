import { storageConfig as cfg, storageScope, utc, type Storage } from "./storage.ts";
import type { Operation } from "./simulation.ts";

const account = "--account-name " + cfg.account;
const blob = account + " --container-name informes --auth-mode login";
const blobFlags = { "--account-name": "account", "--container-name": "name", "--auth-mode": "auth" };
const single = { ...blobFlags, "--name": "file" };
const psBlob = { "-Context": "context", "-Container": "name", "-Blob": "file" };
const psFile = { "-Context": "context", "-ShareName": "name", "-Path": "file" };
const cliFile = { "--account-name": "account", "--share-name": "name", "--path": "file" };
const psExample = "-Context $ctx -Container informes -Blob informe.csv";
const psFiles = "-Context $ctxFiles -ShareName oficina -Path guia.txt";
const cliFiles = account + " --share-name oficina --path guia.txt";
const expiry = utc(60);

export function registerStorage(add: (cmd: string, flags: Record<string,string>, kind: string, example: string) => void) {
  const group = { "--resource-group": "target", "--name": "name" };
  const psGroup = { "-ResourceGroupName": "target", "-Name": "name" };
  add("az storage account create", { ...group, "--location": "location", "--sku": "sku", "--kind": "accountKind" },
    "st-create", "--name stacademia01 --resource-group rg-soporte --location eastus --sku Standard_ZRS --kind StorageV2");
  add("New-AzStorageAccount", { ...psGroup, "-Location": "location", "-SkuName": "sku", "-Kind": "accountKind" },
    "st-create", "-Name stacademia01 -ResourceGroupName rg-soporte -Location eastus -SkuName Standard_ZRS -Kind StorageV2");
  add("az storage account show", { "--resource-group": "target", "--name": "account" },
    "st-show", "--name stacademia01 --resource-group rg-soporte");
  add("Get-AzStorageAccount", { "-ResourceGroupName": "target", "-Name": "account" },
    "st-show", "-Name stacademia01 -ResourceGroupName rg-soporte");
  add("az storage container create", { "--account-name": "account", "--name": "name", "--auth-mode": "auth" },
    "st-container", account + " --name informes --auth-mode login");
  add("New-AzStorageContainer", { "-Name": "name", "-Context": "context" }, "st-container", "-Name informes -Context $ctx");
  add("az storage share-rm create", { ...group, "--storage-account": "account" },
    "st-share", "--storage-account stacademia01 --resource-group rg-soporte --name oficina");
  add("New-AzRmStorageShare", { ...psGroup, "-StorageAccountName": "account" },
    "st-share", "-StorageAccountName stacademia01 -ResourceGroupName rg-soporte -Name oficina");
  for (const upload of [true, false]) {
    const cli = upload ? "upload" : "download";
    const ps = upload ? "Set" : "Get";
    const action = upload ? "upload" : "read";
    add("az storage blob " + cli, { ...single, "--file": "local" },
      "st-" + action, blob + " --name informe.csv --file informe.csv");
    add(ps + "-AzStorageBlobContent", { ...psBlob, [upload ? "-File" : "-Destination"]: "local" },
      "st-" + action, psExample + (upload ? " -File" : " -Destination") + " informe.csv");
    add("az storage file " + cli, { ...cliFile, [upload ? "--source" : "--dest"]: "local" },
      "st-file-" + action, cliFiles + (upload ? " --source" : " --dest") + " guia.txt");
    add(ps + "-AzStorageFileContent", { ...psFile, [upload ? "-Source" : "-Destination"]: "local" },
      "st-file-" + action, psFiles + (upload ? " -Source" : " -Destination") + " guia.txt");
  }
  add("az storage blob list", blobFlags, "st-list", blob);
  add("az storage blob list", { ...blobFlags, "--include": "mode" }, "st-list", blob + " --include d");
  add("Get-AzStorageBlob", { "-Container": "name", "-Context": "context" }, "st-list", "-Container informes -Context $ctx");
  add("Get-AzStorageBlob", { "-Container": "name", "-Context": "context", "-IncludeDeleted": "switch" },
    "st-list", "-Container informes -Context $ctx -IncludeDeleted");
  add("az storage blob undelete", single, "st-restore", blob + " --name informe.csv");
  add("az storage blob delete", single, "st-delete", blob + " --name informe.csv");
  add("Remove-AzStorageBlob", { ...psBlob, "-Force": "switch" }, "st-delete", psExample + " -Force");
  add("az storage blob generate-sas", { ...single, "--permissions": "mode", "--expiry": "expiry",
    "--as-user": "switch", "--https-only": "switch" }, "st-sas",
    blob + " --name informe.csv --permissions r --expiry " + expiry + " --as-user --https-only");
  add("New-AzStorageBlobSASToken", { ...psBlob, "-Permission": "mode", "-ExpiryTime": "expiry", "-Protocol": "protocol" },
    "st-sas", psExample + " -Permission r -ExpiryTime " + expiry + " -Protocol HttpsOnly");
}

export function storageOperation(kind: string, flags: Record<string,string>, values: Record<string,string>): Operation {
  const { auth, context, local, protocol, ...params } = values;
  if (auth !== undefined && auth !== "login") throw Error("Usá --auth-mode login para blobs.");
  if (context && context.toLowerCase() !== (kind.startsWith("st-file-") ? "$ctxfiles" : "$ctx"))
    throw Error("El contexto simulado es $ctx para blobs y $ctxFiles para archivos.");
  if (local && local !== params.file) throw Error("En el aula, usá el mismo nombre local y remoto.");
  if (protocol && protocol.toLowerCase() !== "httpsonly") throw Error("El protocolo admitido es HttpsOnly.");
  if (kind === "st-list" && params.mode && params.mode !== "d") throw Error("El aula admite --include d.");
  if ("-IncludeDeleted" in flags) params.mode = "d";
  return { kind, ...params, ...(kind === "st-sas" && { https: true }) };
}

export function storageHelp(storage: Storage, cli: boolean, review: boolean) {
  const scope = storageScope(storage.account?.name ?? cfg.account, cfg.container);
  const lines = ["Pruebas locales del aula · probar-sas leer | probar-sas escribir"];
  if (!review) {
    lines.push("Solo en el aula · avanzar 60 | avanzar 1440 | avanzar 10080 | restaurar informes informe.csv");
    for (const create of [true, false])
      lines.push((cli ? 'az role assignment ' + (create ? 'create' : 'delete') + ' --assignee ana --role "Storage Blob Data Reader" --scope '
        : (create ? 'New' : 'Remove') + '-AzRoleAssignment -ObjectId ana -RoleDefinitionName "Storage Blob Data Reader" -Scope ') + scope);
  }
  return lines;
}

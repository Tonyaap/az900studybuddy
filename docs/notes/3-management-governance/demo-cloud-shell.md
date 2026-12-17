---
title: "💻 Demo: Azure Cloud Shell"
order: 3.5
outline: [2, 2]
aside: false
---

# 💻 Demo: Azure Cloud Shell

A Cloud Shell demo you can click through. In the real portal you open Cloud Shell with the **`>_` icon** in the top bar, or go to `shell.azure.com`.

**How to use it:** pick a shell and a storage option, then click the commands **in order**. After each one, the 🎓 box explains the exam concept. Three experiments are built in:

1. **Authenticated?** The first command shows who you are, without logging in.
2. **Declarative + idempotent:** deploy the same `main.bicep` file **two or three times**, then list the storage accounts.
3. **Ephemeral or not?** Click **⏻ End session**, then run `ls` / `Get-ChildItem`. Try it once with each storage option (↺ Start over).

<ClientOnly>
  <CloudShellDemo />
</ClientOnly>

## What you should take away

| In the demo you saw… | Exam concept |
|---|---|
| Choose **Bash** or **PowerShell** | Cloud Shell has **both** experiences, each with the Azure CLI **and** Azure PowerShell ([Cloud Shell](./tools-deployment#azure-cloud-shell)) |
| No login, no installation | **Browser-based**, **authenticated**: nothing to install locally |
| "No storage account required" | Storage is **optional**. Without it the session is **ephemeral** and files are deleted when it ends |
| `az group create` vs `New-AzResourceGroup` | **Azure CLI** (`az <group> <action>`) vs **Azure PowerShell** (Verb-Noun cmdlets) ([compare](./tools-deployment#azure-cli-vs-azure-powershell)) |
| `main.bicep` only describes the storage account | **Declarative**: describe *what*, ARM works out *how* ([plain words](./tools-deployment#declarative-and-idempotent-in-plain-words)) |
| Deploy 3× → still **one** storage account | **Idempotent**: same file, same result, every time ([IaC](./tools-deployment#infrastructure-as-code-iac)) |
| Every command → "Microsoft.Resources/…" | All tools talk to **Azure Resource Manager** ([ARM](./tools-deployment#azure-resource-manager-arm)) |
| Deleting the resource group removes the storage account | Delete the group = delete **everything in it** |

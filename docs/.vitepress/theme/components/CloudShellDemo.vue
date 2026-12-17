<script setup lang="ts">
import { ref, computed, nextTick } from 'vue'
import { withBase } from 'vitepress'
import { fmt } from '../composables/useQuestions'

type Shell = 'bash' | 'pwsh'
type Line = { k: 'cmd' | 'out' | 'sys' | 'err'; t: string }
type Note = { text: string; link?: string; linkText?: string }

const T = '/notes/3-management-governance/tools-deployment'
const stage = ref<'welcome' | 'start' | 'shell'>('welcome')
const shell = ref<Shell>('bash')
const storage = ref<'none' | 'mount'>('none')
const lines = ref<Line[]>([])
const note = ref<Note | null>(null)
const busy = ref(false)
const term = ref<HTMLElement | null>(null)

// simulated world
const rg = ref(false)
const file = ref(false)
const deploys = ref(0)
const sessions = ref(1)

const prompt = computed(() => (shell.value === 'bash' ? 'lisa [ ~ ]$ ' : 'PS /home/lisa> '))
const SA = 'stdemo12345'
const BICEP = `param location string = resourceGroup().location

resource sa 'Microsoft.Storage/storageAccounts@2023-05-01' = {
  name: '${SA}'
  location: location
  sku: {
    name: 'Standard_LRS'
  }
  kind: 'StorageV2'
}`
const RG_ERR = "(ResourceGroupNotFound) Resource group 'rg-demo' could not be found."

function chooseShell(s: Shell) {
  shell.value = s
  stage.value = 'start'
  note.value = { text: 'Cloud Shell offers two experiences: **Bash** and **PowerShell**. Both have the **Azure CLI** (`az …`) **and** **Azure PowerShell** (`…-Az…` cmdlets) preinstalled. You can switch later.', link: `${T}#azure-cloud-shell`, linkText: 'Cloud Shell' }
}

function banner() {
  const out: Line[] = [{ k: 'sys', t: 'Requesting a Cloud Shell.Succeeded.\nConnecting terminal...\n\nWelcome to Azure Cloud Shell\n' }]
  if (storage.value === 'none') out.push({ k: 'sys', t: 'Your Cloud Shell session will be ephemeral so no files or system changes will persist beyond your current session.' })
  out.push({ k: 'sys', t: shell.value === 'bash' ? 'Type "az" to use Azure CLI\nType "help" to learn about Cloud Shell\n' : 'Type "help" to learn about Cloud Shell\n' })
  return out
}

function apply() {
  stage.value = 'shell'
  lines.value = banner()
  note.value = storage.value === 'none'
    ? { text: '**No storage account required** = an **ephemeral** session. Fastest start, nothing to pay for, but every file you save is **deleted** when the session ends.', link: `${T}#azure-cloud-shell`, linkText: 'Cloud Shell storage' }
    : { text: '**Mount storage account** = Cloud Shell creates or uses an **Azure Files** share and keeps your `$HOME` (a 5-GB image) between sessions. Normal **storage costs** apply.', link: `${T}#azure-cloud-shell`, linkText: 'Cloud Shell storage' }
}

const cmds: Record<string, { bash: string; pwsh: string; run: () => { out: Line[]; note: Note } }> = {
  who: {
    bash: 'az account show --query "{Subscription:name, User:user.name}" -o table',
    pwsh: 'Get-AzContext | Select-Object Account, Subscription',
    run: () => ({
      out: [{ k: 'out', t: shell.value === 'bash'
        ? 'Subscription        User\n------------------  ----------------\nContoso Production  lisa@contoso.com'
        : 'Account          Subscription\n-------          ------------\nlisa@contoso.com Contoso Production' }],
      note: { text: 'You never typed a password, `az login` or `Connect-AzAccount`. Cloud Shell is **authenticated automatically** with the account you used to open the portal, and it can do exactly what your **RBAC roles** allow.', link: `${T}#azure-cloud-shell`, linkText: 'Cloud Shell' },
    }),
  },
  rg: {
    bash: 'az group create --name rg-demo --location westeurope',
    pwsh: 'New-AzResourceGroup -Name rg-demo -Location westeurope',
    run: () => {
      rg.value = true
      return {
        out: [{ k: 'out', t: shell.value === 'bash'
          ? '{\n  "id": "/subscriptions/…/resourceGroups/rg-demo",\n  "location": "westeurope",\n  "managedBy": null,\n  "name": "rg-demo",\n  "properties": {\n    "provisioningState": "Succeeded"\n  },\n  "tags": null,\n  "type": "Microsoft.Resources/resourceGroups"\n}'
          : 'ResourceGroupName : rg-demo\nLocation          : westeurope\nProvisioningState : Succeeded\nTags              :\nResourceId        : /subscriptions/…/resourceGroups/rg-demo' }],
        note: { text: shell.value === 'bash'
          ? 'An **imperative** command: "do this step, now". Azure CLI syntax is `az <group> <action>`: here `az group create`. The request goes to **Azure Resource Manager**, exactly like a click in the portal would. Next: click **📤 Upload main.bicep** in the toolbar.'
          : 'An **imperative** command: "do this step, now". Azure PowerShell uses **Verb-Noun cmdlets**: here `New-AzResourceGroup`. The request goes to **Azure Resource Manager**, exactly like a click in the portal would. Next: click **📤 Upload main.bicep** in the toolbar.', link: `${T}#azure-cli-vs-azure-powershell`, linkText: 'CLI vs PowerShell' },
      }
    },
  },
  show: {
    bash: 'cat main.bicep',
    pwsh: 'Get-Content ./main.bicep',
    run: () => file.value
      ? { out: [{ k: 'out', t: BICEP }], note: { text: 'This file is **declarative**: it only describes **WHAT** should exist (one storage account, `Standard_LRS`, in the resource group\'s region). There\'s no "create" or "if it doesn\'t exist yet" anywhere. Working out **HOW** is ARM\'s job.', link: `${T}#declarative-vs-imperative`, linkText: 'Declarative vs imperative' } }
      : { out: [{ k: 'err', t: shell.value === 'bash' ? 'cat: main.bicep: No such file or directory' : "Get-Content: Cannot find path '/home/lisa/main.bicep' because it does not exist." }], note: { text: 'The file isn\'t here. Upload it first with **📤 Upload main.bicep** (Cloud Shell toolbar → *Manage files* → *Upload*). If you just ended an **ephemeral** session, this is the proof that its files were deleted.' } },
  },
  deploy: {
    bash: 'az deployment group create --resource-group rg-demo --template-file main.bicep',
    pwsh: 'New-AzResourceGroupDeployment -ResourceGroupName rg-demo -TemplateFile ./main.bicep',
    run: () => {
      if (!file.value) return { out: [{ k: 'err', t: shell.value === 'bash' ? "ERROR: unrecognized template file 'main.bicep': file not found" : "New-AzResourceGroupDeployment: Cannot find path '/home/lisa/main.bicep' because it does not exist." }], note: { text: 'No template file in this session. Upload **main.bicep** first.' } }
      if (!rg.value) return { out: [{ k: 'err', t: (shell.value === 'bash' ? 'ERROR: ' : 'New-AzResourceGroupDeployment: ') + RG_ERR }], note: { text: 'A resource-group deployment needs an **existing resource group** to deploy into. Create **rg-demo** first.' } }
      deploys.value++
      const n = deploys.value
      return {
        out: [{ k: 'out', t: shell.value === 'bash'
          ? `{\n  "id": "/subscriptions/…/resourceGroups/rg-demo/providers/Microsoft.Resources/deployments/main",\n  "name": "main",\n  "properties": {\n    "mode": "Incremental",\n    "outputResources": [\n      { "id": "/subscriptions/…/resourceGroups/rg-demo/providers/Microsoft.Storage/storageAccounts/${SA}" }\n    ],\n    "provisioningState": "Succeeded",\n    …\n  },\n  "resourceGroup": "rg-demo"\n}`
          : 'DeploymentName          : main\nResourceGroupName       : rg-demo\nProvisioningState       : Succeeded\nMode                    : Incremental\nOutputs                 :' }],
        note: n === 1
          ? { text: 'ARM read the **desired state** from the file, worked out the API calls and order itself, and made Azure match it: **one** storage account. 💡 Now **run the same deployment again** and watch what happens.', link: `${T}#arm-templates`, linkText: 'ARM templates' }
          : { text: `You've deployed the same file **${n}×**. Still **one** storage account, not ${n}. That's **idempotent**: ARM compares desired state with what already exists and only changes the difference (here: nothing). Like pressing the elevator button for floor 5 again: you still end up on floor 5.`, link: `${T}#declarative-and-idempotent-in-plain-words`, linkText: 'Idempotent' },
      }
    },
  },
  list: {
    bash: 'az storage account list --resource-group rg-demo --query "[].{Name:name, Sku:sku.name}" -o table',
    pwsh: 'Get-AzStorageAccount -ResourceGroupName rg-demo | Select-Object StorageAccountName, Location',
    run: () => {
      if (!rg.value) return { out: [{ k: 'err', t: (shell.value === 'bash' ? 'ERROR: ' : 'Get-AzStorageAccount: ') + RG_ERR }], note: { text: 'The resource group doesn\'t exist (any more).' } }
      const rows = deploys.value > 0
      return {
        out: [{ k: 'out', t: shell.value === 'bash'
          ? (rows ? `Name         Sku\n-----------  ------------\n${SA}  Standard_LRS` : '')
          : (rows ? `StorageAccountName Location\n------------------ --------\n${SA}        westeurope` : '') }],
        note: rows
          ? { text: `Exactly **one** storage account, after **${deploys.value}** deployment(s). Same file → same environment, every time. That's the IaC promise.`, link: `${T}#infrastructure-as-code-iac`, linkText: 'IaC' }
          : { text: 'Empty: nothing deployed into **rg-demo** yet.' },
      }
    },
  },
  cross: {
    bash: 'az group list --query "[].{Name:name, Location:location}" -o table',
    pwsh: 'az group list --query "[].{Name:name, Location:location}" -o table',
    run: () => ({
      out: [{ k: 'out', t: rg.value ? 'Name     Location\n-------  ----------\nrg-demo  westeurope' : '' }],
      note: shell.value === 'pwsh'
        ? { text: 'An `az` command, typed in the **PowerShell** experience, and it works. Cloud Shell has **both** tools in **both** shells. "Cloud Shell only supports PowerShell" (or only Bash) → **No**.', link: `${T}#azure-cloud-shell`, linkText: 'Cloud Shell' }
        : { text: 'Azure CLI in Bash, the classic combination. The PowerShell experience has the Azure CLI as well, and this Bash session has Azure PowerShell preinstalled too.', link: `${T}#azure-cloud-shell`, linkText: 'Cloud Shell' },
    }),
  },
  del: {
    bash: 'az group delete --name rg-demo --yes',
    pwsh: 'Remove-AzResourceGroup -Name rg-demo -Force',
    run: () => {
      if (!rg.value) return { out: [{ k: 'err', t: (shell.value === 'bash' ? 'ERROR: ' : 'Remove-AzResourceGroup: ') + RG_ERR }], note: { text: 'Already gone.' } }
      rg.value = false; deploys.value = 0
      return {
        out: shell.value === 'bash' ? [] : [{ k: 'out', t: 'True' }],
        note: { text: 'Deleting a resource group **deletes everything inside it**: the storage account is gone too. (A **Delete lock** on the group would have stopped this, even for an Owner.)', link: '/notes/3-management-governance/governance-compliance#resource-locks', linkText: 'Resource locks' },
      }
    },
  },
  ls: {
    bash: 'ls',
    pwsh: 'Get-ChildItem',
    run: () => {
      const names = [...(storage.value === 'mount' ? ['clouddrive'] : []), ...(file.value ? ['main.bicep'] : [])]
      const t = shell.value === 'bash' ? names.join('  ')
        : names.length ? '    Directory: /home/lisa\n\nUnixMode    User Group    LastWriteTime  Size Name\n--------    ---- -----    -------------  ---- ----\n' + names.map((n) => (n === 'clouddrive' ? 'lrwxrwxrwx  lisa lisa  11/12/2026 09:58    22 clouddrive' : '-rw-r--r--  lisa lisa  11/12/2026 10:14   239 main.bicep')).join('\n') : ''
      return {
        out: t ? [{ k: 'out', t }] : [],
        note: sessions.value > 1
          ? (storage.value === 'none'
            ? { text: '**Empty.** This is a **new ephemeral session**, so `main.bicep` was **deleted** when the previous session ended. Your Azure resources were not affected: they live in Azure, not in the shell.', link: `${T}#azure-cloud-shell`, linkText: 'Cloud Shell storage' }
            : { text: '`main.bicep` **survived** the restart because your `$HOME` is stored on an **Azure Files** share (the mounted storage account).', link: `${T}#azure-cloud-shell`, linkText: 'Cloud Shell storage' })
          : { text: 'Your home directory in this Cloud Shell session.' },
      }
    },
  },
}
const order = ['who', 'rg', 'show', 'deploy', 'list', 'cross', 'del', 'ls'] as const

async function scroll() { await nextTick(); if (term.value) term.value.scrollTop = term.value.scrollHeight }

function run(id: string) {
  if (busy.value) return
  const c = cmds[id]
  lines.value.push({ k: 'cmd', t: shell.value === 'bash' ? c.bash : c.pwsh })
  busy.value = true
  scroll()
  setTimeout(() => {
    const r = c.run()
    lines.value.push(...r.out)
    note.value = r.note
    busy.value = false
    scroll()
  }, id === 'deploy' || id === 'del' ? 900 : 350)
}

function upload() {
  file.value = true
  lines.value.push({ k: 'sys', t: '📤 Uploaded main.bicep to /home/lisa' })
  note.value = { text: 'You can **upload and download** files through the Cloud Shell toolbar (*Manage files*). Next: look inside the file.' }
  scroll()
}

function endSession() {
  sessions.value++
  if (storage.value === 'none') file.value = false
  lines.value = [{ k: 'sys', t: '⏻ Session ended (you closed Cloud Shell, restarted it, or it was idle for 20 minutes).\n' }, ...banner()]
  note.value = { text: 'A **new session** started. What happened to `main.bicep`? Run `' + (shell.value === 'bash' ? 'ls' : 'Get-ChildItem') + '` to find out.' }
  scroll()
}

function startOver() {
  stage.value = 'welcome'; lines.value = []; note.value = null
  rg.value = false; file.value = false; deploys.value = 0; sessions.value = 1
}
</script>

<template>
  <div class="cs">
    <div class="cs-crumb">Azure portal  ›  top bar  ›  Cloud Shell icon <span class="cs-icon">&gt;_</span></div>

    <div v-if="stage === 'welcome'" class="cs-panel">
      <h3 class="cs-title">Welcome to Azure Cloud Shell</h3>
      <p class="cs-muted">Select Bash or PowerShell. You can change shells any time.</p>
      <div class="cs-choice">
        <button class="cs-big" @click="chooseShell('bash')"><strong>Bash</strong><small>Azure CLI feels most at home here</small></button>
        <button class="cs-big" @click="chooseShell('pwsh')"><strong>PowerShell</strong><small>Azure PowerShell cmdlets feel most at home here</small></button>
      </div>
    </div>

    <div v-else-if="stage === 'start'" class="cs-panel">
      <h3 class="cs-title">Getting started</h3>
      <label class="cs-radio"><input v-model="storage" type="radio" value="none"> <span><strong>No storage account required</strong><small>Ephemeral session: files are deleted when the session ends</small></span></label>
      <label class="cs-radio"><input v-model="storage" type="radio" value="mount"> <span><strong>Mount storage account</strong><small>Keep your files between sessions (Azure Files share, normal storage costs)</small></span></label>
      <div class="cs-sub"><span>Subscription</span><span class="cs-select">Contoso Production ▾</span></div>
      <div class="cs-actions"><button class="cs-btn primary" @click="apply">Apply</button><button class="cs-btn" @click="startOver">Back</button></div>
    </div>

    <template v-else>
      <div class="cs-bar">
        <span class="cs-badge">{{ shell === 'bash' ? 'Bash' : 'PowerShell' }}</span>
        <span class="cs-badge" :class="storage">{{ storage === 'none' ? 'Ephemeral' : 'Storage mounted' }}</span>
        <button class="cs-tool" :disabled="busy" @click="upload">📤 Upload main.bicep</button>
        <button class="cs-tool" :disabled="busy" @click="endSession">⏻ End session</button>
        <button class="cs-tool" @click="startOver">↺ Start over</button>
      </div>
      <div ref="term" class="cs-term" aria-live="polite">
        <div v-for="(l, i) in lines" :key="i" :class="'cs-l-' + l.k"><span v-if="l.k === 'cmd'" class="cs-prompt">{{ prompt }}</span>{{ l.t }}</div>
        <div v-if="!busy"><span class="cs-prompt">{{ prompt }}</span><span class="cs-cursor">▋</span></div>
        <div v-else class="cs-l-sys">…</div>
      </div>
      <div class="cs-cmds">
        <span class="cs-muted">Click to type a command:</span>
        <button v-for="id in order" :key="id" class="cs-cmd" :disabled="busy" @click="run(id)"><code>{{ shell === 'bash' ? cmds[id].bash : cmds[id].pwsh }}</code></button>
      </div>
    </template>

    <div v-if="note" class="cs-note">
      <span>🎓 </span><span v-html="fmt(note.text)" />
      <a v-if="note.link" class="cs-link" :href="withBase(note.link)">→ {{ note.linkText }}</a>
    </div>
  </div>
</template>

<style scoped>
.cs { border: 1px solid var(--vp-c-divider); border-radius: 12px; padding: 14px 16px 16px; margin: 20px 0; background: var(--vp-c-bg); font-size: 14px; }
.cs-crumb { font-size: 12px; color: var(--vp-c-text-2); margin-bottom: 8px; }
.cs-icon { font-family: var(--vp-font-family-mono); border: 1px solid var(--vp-c-divider); border-radius: 4px; padding: 0 4px; }
.cs-panel { border: 1px solid var(--vp-c-divider); border-radius: 8px; padding: 14px; background: var(--vp-c-bg-soft); }
.cs-title { margin: 0 0 4px !important; font-size: 18px; border: 0 !important; padding: 0 !important; }
.cs-muted { color: var(--vp-c-text-2); font-size: 13px; margin: 0 0 10px !important; }
.cs-choice { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 10px; }
.cs-big { text-align: left; border: 2px solid var(--vp-c-divider); border-radius: 8px; background: var(--vp-c-bg); padding: 12px; cursor: pointer; color: var(--vp-c-text-1); }
.cs-big:hover { border-color: #0078d4; }
.cs-big strong { display: block; font-size: 15px; }
.cs-big small, .cs-radio small { display: block; color: var(--vp-c-text-2); font-size: 12.5px; }
.cs-radio { display: flex; gap: 8px; align-items: flex-start; padding: 8px 0; cursor: pointer; }
.cs-radio input { margin-top: 4px; }
.cs-sub { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; margin: 6px 0 12px; font-size: 13.5px; }
.cs-select { border: 1px solid var(--vp-c-text-3); border-radius: 4px; padding: 4px 8px; background: var(--vp-c-bg); }
.cs-actions { display: flex; gap: 8px; }
.cs-btn { border: 1px solid var(--vp-c-text-3); background: var(--vp-c-bg); color: var(--vp-c-text-1); border-radius: 4px; padding: 6px 14px; cursor: pointer; font-size: 13.5px; }
.cs-btn.primary { background: #0078d4; border-color: #0078d4; color: #fff; }
.cs-bar { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; background: #1f1f1f; border-radius: 8px 8px 0 0; padding: 6px 8px; }
.cs-badge { font-size: 12px; font-weight: 700; color: #fff; background: #0078d4; border-radius: 4px; padding: 2px 8px; }
.cs-badge.none { background: #8a5a00; }
.cs-badge.mount { background: #107c10; }
.cs-tool { font-size: 12.5px; color: #e6e6e6; background: transparent; border: 1px solid #555; border-radius: 4px; padding: 2px 8px; cursor: pointer; }
.cs-tool:disabled, .cs-cmd:disabled { opacity: .5; cursor: wait; }
.cs-term { background: #0c0c0c; color: #e6e6e6; font-family: var(--vp-font-family-mono); font-size: 12.5px; line-height: 1.5; padding: 10px 12px; height: 300px; overflow: auto; white-space: pre-wrap; overflow-wrap: anywhere; border-radius: 0 0 8px 8px; }
.cs-prompt { color: #3fb950; }
.cs-l-sys { color: #9da5b4; }
.cs-l-err { color: #ff7b72; }
.cs-cursor { animation: csblink 1s steps(1) infinite; }
@keyframes csblink { 50% { opacity: 0; } }
.cs-cmds { display: flex; flex-direction: column; gap: 5px; margin-top: 10px; }
.cs-cmds .cs-muted { margin: 0 !important; }
.cs-cmd { text-align: left; border: 1px solid var(--vp-c-divider); background: var(--vp-c-bg-soft); border-radius: 6px; padding: 5px 8px; cursor: pointer; overflow-wrap: anywhere; }
.cs-cmd:hover:not(:disabled) { border-color: #0078d4; }
.cs-cmd code { background: none !important; padding: 0 !important; font-size: 12.5px; color: var(--vp-c-text-1); }
.cs-note { margin-top: 10px; padding: 10px 12px; border-left: 3px solid var(--vp-c-brand-1); background: var(--vp-c-brand-soft); border-radius: 0 8px 8px 0; font-size: 13.5px; line-height: 1.55; }
.cs-link { display: inline-block; margin-left: 6px; font-weight: 600; font-size: 13px; }
</style>

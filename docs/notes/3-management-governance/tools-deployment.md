---
title: Tools & deployment
order: 3
outline: deep
---

# Managing and deploying Azure resources

> **Skills outline:** *Describe features and tools for managing and deploying Azure resources* (Domain 3, Describe Azure management and governance, 30–35%)
> - Describe the Azure portal
> - Describe Azure Cloud Shell, including Azure Command-Line Interface (CLI) and Azure PowerShell
> - Describe the purpose of Azure Arc
> - Describe infrastructure as code (IaC)
> - Describe Azure Resource Manager (ARM) and ARM templates

## Azure portal

The **Azure portal** is a **web-based, unified console** with a **graphical user interface (GUI)**. It's the alternative to command-line tools.

- Build, manage and monitor everything from simple web apps to complex deployments.
- Create **custom dashboards** for an organised view of your resources.
- Configure **accessibility** options.
- It's designed for **resiliency and continuous availability**: it has a presence in **every Azure datacenter**, it's updated continuously, and it needs **no downtime for maintenance**.
- **Limitation:** clicking through the portal is **manual**. It isn't **repeatable or automatable**, and it isn't infrastructure as code. For that, use scripts (CLI / PowerShell) or templates (ARM / Bicep).

::: tip Remember
The Learn module also mentions **Copilot in Azure**, an AI assistant in the portal that can explain services and draft commands or scripts. You still validate what it suggests.
:::

## Azure mobile app

Not in the skills outline, but many courses mention it. The **Azure mobile app** (free, **iOS and Android**) lets you **monitor and manage** your resources on the go:
- view the status, health and metrics of resources, **Service Health** issues, and **cost**
- run common operations such as **start, stop or restart a VM**
- get **push notifications** for alerts
- open **Cloud Shell**

It's meant for quick checks and simple admin tasks, not for building whole environments.

## Azure Cloud Shell

::: tip 💻 See it
Try the interactive **[Cloud Shell demo](./demo-cloud-shell)**: choose Bash or PowerShell, run real commands, deploy a Bicep file three times, and see what an ephemeral session does to your files.
:::

**Azure Cloud Shell** is an **interactive, authenticated, browser-based terminal** for managing Azure resources.

| Feature | Detail |
|---|---|
| **Access** | From the portal (the Cloud Shell icon), `shell.azure.com`, the Azure mobile app, and VS Code |
| **Shells** | Choose **Bash** or **PowerShell**. Both come with **Azure CLI and Azure PowerShell preinstalled**, plus tools like Git, kubectl, Terraform and Bicep. |
| **Installation** | **None.** Nothing to install or configure locally. |
| **Authentication** | **Automatically authenticated** with your Azure credentials, so it knows who you are and what permissions you have. |
| **Host** | A temporary, per-session, per-user host running **Azure Linux**. The machine is free. |
| **Timeout** | The session ends after **20 minutes** without interactive activity. |
| **Storage** | **Optional.** The first time you start Cloud Shell, you choose **with or without** a storage account. **Without** one, you get an **ephemeral session**: files are deleted when the session ends. **With** one, Cloud Shell mounts an **Azure Files** share and persists your `$HOME` (a **5-GB** image), and normal storage costs apply. |

::: danger EXAM TRAP: Cloud Shell isn't "the Azure CLI"
Cloud Shell is the **browser-hosted shell environment**. It supports **both** Bash (with the Azure CLI) **and** PowerShell (with Azure PowerShell). "Cloud Shell only supports PowerShell" (or only Bash) → **No**.
:::

## Azure CLI vs Azure PowerShell

Both are **command-line tools that call the Azure REST API through Azure Resource Manager**. Microsoft describes them as **functionally equivalent**. The main difference is **syntax**, so the choice mostly comes down to which language you already know.

| | **Azure CLI** | **Azure PowerShell** |
|---|---|---|
| **Command style** | `az <group> <subgroup> <action>`, e.g. `az vm create`, `az group list` | **Cmdlets** in Verb-Noun form from the **Az module**, e.g. `New-AzVM`, `Get-AzResourceGroup` |
| **Associated shell** | **Bash** (Microsoft Learn calls it "the Bash-based Azure CLI"), though `az` also runs in other shells | **PowerShell** |
| **Platforms** | Windows, **macOS, Linux**, and Cloud Shell | Windows, **macOS, Linux** (PowerShell 7), and Cloud Shell |
| **Style of automation** | **Imperative** scripts | **Imperative** scripts |
| **Good for** | Teams used to Linux/Bash | Teams used to Windows/PowerShell |

::: danger EXAM TRAP: "Azure PowerShell runs only on Windows"
**No.** Azure PowerShell can be installed on **Windows, Linux and macOS**, and it's also in Cloud Shell. The same goes for the Azure CLI.
:::

::: info Keywords
"`az ...` command" → **Azure CLI** · "`New-Az...`, `Get-Az...` cmdlet" → **Azure PowerShell** · "**browser**, **no installation**, already authenticated" → **Cloud Shell** · "**GUI**, dashboards" → **Azure portal**
:::

## Which management tool?

| Need | Tool |
|---|---|
| Point-and-click management with a **graphical interface** and custom dashboards | **Azure portal** |
| Run commands from **any browser** without installing anything (e.g. a locked-down kiosk PC or a borrowed laptop) | **Cloud Shell** |
| Script with `az` commands on a Linux or Mac workstation | **Azure CLI** |
| Script with cmdlets, reusing existing PowerShell skills | **Azure PowerShell** |
| Deploy the same environment **repeatably** from a **declarative** file | **ARM template / Bicep** (IaC) |
| Manage **non-Azure** servers and Kubernetes clusters from Azure | **Azure Arc** |

## Azure Arc

**Azure Arc** extends **Azure management and governance** to resources **outside Azure**: **on-premises** datacenters, **other public clouds** (AWS, Google Cloud) and the **edge**. It works with **Azure Resource Manager** by **projecting** non-Azure resources **into ARM**, so they appear in Azure as resources you can manage like native ones.

### "Extends ARM to servers and Kubernetes anywhere": what that means {#what-extends-arm-means}

Step by step:

1. **ARM is Azure's "front desk".** Everything Azure can do for governance (Policy, RBAC, tags, Monitor, Defender) works on **resources that ARM knows about**.
2. Normally ARM only knows about things **inside Azure**. Your own Windows server in the basement, or a Linux VM in AWS, is invisible to it.
3. You **install a small Arc agent** on that server (for Kubernetes: deploy the Arc agents into the cluster). The agent registers it with ARM.
4. The server now appears in the **Azure portal** as a resource (*Azure Arc-enabled server*) **in a resource group**, with a resource ID, just like an Azure VM.
5. Because ARM now knows about it, **all ARM-based tools work on it**: assign Azure Policy, give RBAC access, add tags, monitor it, protect it with Defender for Cloud.

<div class="sb-diagram">
  <div class="box sub"><div class="lbl">☁️ Azure Resource Manager <small>one control plane</small></div>
    <div class="chips"><span class="chip">🖥️ Azure portal</span><span class="chip">📏 Azure Policy</span><span class="chip">👤 RBAC</span><span class="chip">🏷️ Tags</span><span class="chip">📈 Azure Monitor</span><span class="chip">🛡️ Defender for Cloud</span></div>
    <div class="box rg" style="margin-top:10px"><div class="lbl">🗂️ rg-hybrid <small>resource group</small></div>
      <div class="chips"><span class="chip">🖥️ vm-web-01 <em>(Azure VM)</em></span><span class="chip">🔗 srv-basement-01 <em>(Arc-enabled server)</em></span><span class="chip">🔗 aws-linux-07 <em>(Arc-enabled server)</em></span><span class="chip">🔗 k8s-factory <em>(Arc-enabled Kubernetes)</em></span></div>
    </div>
  </div>
  <div class="fan">▲ ▲ ▲</div>
  <div class="row">
    <div class="node">🏢 On-premises<small>Windows Server + Arc agent</small></div>
    <div class="node">🟧 Other cloud (AWS / Google Cloud)<small>Linux VM + Arc agent</small></div>
    <div class="node">🏭 Edge<small>Kubernetes cluster + Arc agents</small></div>
  </div>
  <div class="note">The machines <strong>stay where they are</strong>. Only their <strong>management</strong> is "projected" into Azure. That's why Microsoft calls it a <strong>consistent multicloud and on-premises management platform</strong>.</div>
</div>

Once a resource is Arc-enabled, you can use familiar Azure capabilities on it:
- **Azure Policy** and governance
- **Azure RBAC** access control
- **Tags**, resource groups, inventory in the portal and Azure Resource Graph
- **Azure Monitor** and **Microsoft Defender for Cloud** (these are billed at their normal prices)
- DevOps practices such as **GitOps** for Kubernetes

### What Arc can manage

Microsoft Learn lists these resource types **hosted outside Azure**:
- **Servers** (physical and virtual Windows and Linux servers)
- **Kubernetes clusters** (running anywhere, many distributions)
- **Azure data services** (e.g. SQL Managed Instance running on your own Kubernetes)
- **SQL Server** (instances outside Azure)
- **Virtual machines** (VMware vSphere, System Center VMM, Azure Local)

### Arc vs ARM

| | **Azure Resource Manager (ARM)** | **Azure Arc** |
|---|---|---|
| **What it is** | The **deployment and management service / layer** for Azure. Every request goes through it. | A bridge that **extends** ARM-based management **beyond Azure** |
| **Resources** | Azure resources | **Non-Azure** resources (on-prem, multicloud, edge) projected into ARM |
| **Keyword** | "consistent management layer", "templates", "every request" | "**hybrid**", "**multicloud**", "**on-premises servers**", "**manage from Azure**" |

::: info Keywords
"manage **on-premises** / **AWS** / **GCP** servers **from the Azure portal**", "apply **Azure Policy to non-Azure** machines", "**hybrid and multicloud** governance", "single control plane across environments" → **Azure Arc**
:::

::: danger EXAM TRAP: Arc doesn't migrate anything
Azure Arc **doesn't move** your servers into Azure. They stay where they are, and Arc lets you **manage** them from Azure. Moving them is **Azure Migrate**.
:::

## Infrastructure as code (IaC)

**Infrastructure as code** means **managing and provisioning infrastructure through code and templates** instead of manual configuration.

- **Repeatable and consistent**: deploy identical dev, test and prod environments.
- **Version-controlled**: store the code in Git, review changes, roll back.
- **Automatable**: run it from CI/CD pipelines.
- Azure IaC tools: **ARM templates (JSON)**, **Bicep**, and third-party **Terraform** (HashiCorp, HCL). Scripts in Azure CLI or PowerShell are a simpler, **imperative** starting point.
- Microsoft's analogy: *just as the same source code always produces the same program, the same IaC code produces **the same environment every time it's applied***.

IaC is a key **DevOps** practice. Three terms that are often grouped together:

| Term | In one line |
|---|---|
| **IaC** | The **infrastructure** (networks, VMs, load balancers) is code in Git |
| **CI/CD** | **Continuous integration / continuous delivery**: every change is automatically built, tested and deployed by a pipeline. IaC lets the pipeline deploy the **infrastructure** too. |
| **DevSecOps** | DevOps with **security built into every step** (scanning code and templates in the pipeline) instead of bolting it on at the end |

::: info Keywords
"**same environment every time**", "**repeatable**", "**version control** for infrastructure", "avoid **configuration drift**" → **IaC** · "describe the **desired state**" → **declarative** · "run it again, **same result**" → **idempotent**
:::

### Declarative vs imperative

| | **Declarative** | **Imperative** |
|---|---|---|
| **You describe...** | **WHAT** the end state should be | **HOW** to get there, step by step |
| **Who works out the order?** | The engine (ARM works out dependencies) | You (the script runs commands in sequence) |
| **Running it twice** | **Idempotent**: same result, no duplicates | Can fail or create duplicates unless you add checks |
| **Azure examples** | **ARM templates, Bicep**, Terraform | **Azure CLI** and **Azure PowerShell** scripts |

::: tip Remember
**Declarative = Destination** (describe the end state). **Imperative = Instructions** (list the commands).
:::

### Declarative and idempotent in plain words {#declarative-and-idempotent-in-plain-words}

**Declarative = say WHAT you want, let ARM figure out HOW.** Think of a taxi: you say *"Schiphol, terminal 2"* (declarative). You don't give the driver every turn (imperative). The driver (ARM) picks the route: which resources first, which in parallel, which API calls.

<div class="sb-diagram">
  <div class="row">
    <div class="box sub"><div class="lbl">📄 Declarative: <code>main.bicep</code> <small>WHAT</small></div>
      <pre class="code-mini">resource sa 'Microsoft.Storage/storageAccounts@2023-05-01' = {
  name: 'stdemo12345'
  location: 'westeurope'
  sku: {
    name: 'Standard_LRS'
  }
  kind: 'StorageV2'
}</pre>
      <div class="note">"One storage account like this should exist." No verbs, no order.</div>
    </div>
    <div class="box"><div class="lbl">⌨️ Imperative: a script <small>HOW</small></div>
      <pre class="code-mini">az group create -n rg-demo -l westeurope
az storage account create -n stdemo12345 \
  -g rg-demo --sku Standard_LRS
az storage container create ...</pre>
      <div class="note">"Do step 1, then step 2, then step 3." <strong>You</strong> decide the order.</div>
    </div>
  </div>
</div>

**Idempotent = running it once or ten times gives the same result.** Think of an elevator: pressing **"floor 5"** five times still takes you to floor 5 (idempotent). Pressing **"one floor up"** five times takes you somewhere else each time (not idempotent).

<div class="sb-diagram">
  <div class="flow"><div class="node">📄 Deploy template</div><div class="arrow backbone">1st run: creates it</div><div class="node ok">🗄️ 1 storage account</div></div>
  <div class="flow"><div class="node">📄 Deploy again</div><div class="arrow backbone">2nd run: already matches, nothing to do</div><div class="node ok">🗄️ still 1</div></div>
  <div class="flow"><div class="node">📄 Change <code>sku</code> to GRS, deploy</div><div class="arrow backbone">3rd run: changes only the difference</div><div class="node ok">🗄️ still 1, now GRS</div></div>
</div>

Why it matters: you can **safely re-run** a deployment (after a failure, in a pipeline, in a new environment) and you always get **the same environment**, never duplicates. That's what people mean by *"deploy many times and get the same resources and state"*.

::: tip 💻 See it
In the **[Cloud Shell demo](./demo-cloud-shell)**, deploy `main.bicep` two or three times, then list the storage accounts. There's still exactly one.
:::

## Azure Resource Manager (ARM)

**Azure Resource Manager** is **the deployment and management service for Azure**. It provides the **management layer** to create, update and delete resources.

- **Every request**, whether from the **portal, Azure CLI, Azure PowerShell, REST API or SDKs**, goes to **ARM**. ARM **authenticates and authorizes** it and then sends it to the right Azure service (resource provider).
- Because every tool uses the same API, you get **consistent results and capabilities** in all of them.
- **RBAC, tags, locks and Azure Policy** are all applied through ARM.

With ARM you can:
- Manage infrastructure through **declarative templates** rather than scripts.
- **Deploy, manage and monitor resources as a group** (resource groups) rather than one by one.
- **Redeploy** throughout the development lifecycle with confidence that the result is consistent.
- **Define dependencies** so resources are deployed in the right order.
- Apply **access control** (RBAC is natively integrated) and **tags** for organisation and cost reporting.

### ARM templates

An **ARM template** is a **JSON file** that **declaratively** defines the Azure resources you want to deploy.

| Benefit | Meaning |
|---|---|
| **Declarative syntax** | Describe *what* to deploy, not step-by-step commands. |
| **Repeatable results** | Deploy the same template many times across environments and get the same result (**idempotent**). |
| **Orchestration** | ARM works out the **dependency order** and deploys resources **in parallel** where possible. |
| **Validation** | ARM **validates** the template **before** deployment starts. |
| **Modularity** | Split into smaller templates and link or nest them. |
| **Extensibility** | Add **deployment scripts** (PowerShell or Bash) for setup steps before or after resource creation. |

### Bicep

**Bicep** is a **declarative, domain-specific language** for deploying Azure resources. It is **simpler and more concise than JSON** ARM templates.

- A Bicep file is **compiled (transpiled) into an ARM template (JSON)**, and **ARM** does the deployment, so anything an ARM template can do, Bicep can do.
- It supports all current Azure resource types and API versions right away.
- It's **idempotent**, **modular** (Bicep modules), and ARM handles orchestration.

::: info Keywords
"**JSON** file defining infrastructure" → **ARM template** · "simpler syntax that **compiles to ARM JSON**" → **Bicep** · "**all requests** from portal/CLI/PowerShell go through..." → **Azure Resource Manager** · "describe the **desired state**" → **declarative**
:::

## Exam traps

::: danger EXAM TRAP: ARM vs ARM template
**Azure Resource Manager** is the **service** (the management layer). An **ARM template** is a **JSON file** you give to that service. "ARM templates authenticate requests from the portal" → **No**. Resource Manager does that.
:::

::: danger EXAM TRAP: CLI and PowerShell scripts are not declarative
Scripts made of `az` or `New-Az*` commands are **imperative**: they're repeatable and automatable, but they describe steps, not end states. **ARM templates and Bicep** are the **declarative** answers.
:::

::: danger EXAM TRAP: "Azure Arc is needed to manage Azure VMs"
**No.** Azure VMs are already managed by ARM. Arc is for resources **outside** Azure.
:::

## Quick self-check

1. An admin must run Azure commands from a public library PC where nothing can be installed. → *Cloud Shell*
2. Which tool uses commands like `New-AzResourceGroup`? → *Azure PowerShell*
3. You need to apply the same Azure Policy to Linux servers in AWS and in your datacenter. → *Azure Arc*
4. Which service receives every create request, whether from the portal, the CLI or the REST API? → *Azure Resource Manager*
5. You must deploy identical environments repeatedly from a file that describes the desired end state. → *ARM template or Bicep (declarative IaC)*
6. Does Cloud Shell require a storage account? → *No. Storage is optional, and without it the session is ephemeral.*
7. You deploy the same ARM template three times to the same resource group. How many storage accounts do you get? → *One. ARM templates are idempotent.*
8. What has to happen before an on-premises server shows up in the Azure portal? → *Install the Azure Arc agent, so the server is projected into ARM as an Arc-enabled server.*

Want more? Head to the [Drill](/exam/drill?topic=iac-arm).

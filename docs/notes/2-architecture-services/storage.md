---
title: Storage
order: 4
outline: deep
---

# Azure storage services

> **Skills outline:** *Describe Azure storage services* (Domain 2, Describe Azure architecture and services, 35–40%)
> - Compare Azure Storage services
> - Describe storage tiers
> - Describe redundancy options
> - Describe storage account options and storage types
> - Identify options for moving files, including AzCopy, Azure Storage Explorer, and Azure File Sync
> - Describe migration options, including Azure Migrate and Azure Data Box

## Azure Storage services

::: tip 🗄️ See it
Click through the portal wizard field by field: [Demo: create a storage account](./demo-create-storage).
:::

A **storage account** is the container for the core data services. It gives your data a **unique namespace** that's reachable **from anywhere in the world over HTTP or HTTPS**. All data written to Azure Storage is **encrypted by the service**.

| Service | What it stores | Access | Typical use / keyword |
|---|---|---|---|
| **Azure Blobs** | **Unstructured object** data: text or binary (images, video, backups, logs). Block, append and page blobs | HTTP/HTTPS (URL, REST, SDKs, CLI, PowerShell) | "**unstructured**", "stream video", "serve images to a browser", "backup/archive", "data lake" |
| **Azure Files** | **Fully managed file shares** | **SMB** (Windows, Linux, macOS) and **NFS** (Linux) | "**lift-and-shift** an app that uses a **file share**", "mount a drive (`Z:`) on many VMs and on-prem PCs" |
| **Azure Queues** | **Messages** (up to **64 KB** each; millions per queue) | Authenticated HTTP/HTTPS | "**decouple** app components", "**asynchronous** processing", backlog of work; often triggers Azure Functions |
| **Azure Tables** | **NoSQL**, **structured, non-relational** key/attribute data (schemaless) | Authenticated calls | "structured **NoSQL**", "no relational schema needed" |
| **Azure Disks** | **Block-level storage volumes for Azure VMs** (managed disks) | Attached to a VM | "**VM disk**", "OS and data disk". Types: Ultra Disk, Premium SSD v2, Premium SSD, Standard SSD, Standard HDD |
| **Data Lake Storage Gen2** | **Built on top of Blob storage**, adding a **hierarchical namespace** for **big-data analytics** | `dfs` endpoint | "big-data **analytics**", "hierarchical namespace", "Hadoop/Spark" |

Storage endpoints follow this pattern: `https://<account>.blob.core.windows.net`, `.file.`, `.queue.`, `.table.`, `.dfs.` (Data Lake Gen2).

::: danger EXAM TRAP: Queues vs Tables vs Blobs
- **Queue** = **messages** between components, *not* a database.
- **Table** = **NoSQL key/attribute** data, *not* relational SQL. (For relational data use Azure SQL Database.)
- **Blob** = **objects/files without a file-share protocol**. If the question says **SMB** or **NFS share**, the answer is **Azure Files**.
:::

::: info Keywords
- "**massive unstructured** data" → **Blob**
- "**block-level** storage volumes", "used with **Azure VMs**" → **Disks**
- "**structured NoSQL**", "schemaless key/attribute" → **Table**
- "large numbers of **messages**", "via authenticated **HTTP or HTTPS**" → **Queue**
- "file share", "**SMB** or **NFS**" → **Files**
:::

### What lives in a storage account

<div class="sb-diagram">
  <div class="row">
    <div class="box sub" style="flex: 3 1 300px">
      <div class="lbl">🗄️ Storage account <code>stcontoso</code> <small>one name → one URL per service</small></div>
      <div class="chips">
        <span class="chip">🪣 <strong>Blobs</strong> · <code>stcontoso.blob…</code><br><small>containers → blobs (+ Data Lake Gen2)</small></span>
        <span class="chip">📁 <strong>Files</strong> · <code>stcontoso.file…</code><br><small>file shares (SMB / NFS)</small></span>
        <span class="chip">📨 <strong>Queues</strong> · <code>stcontoso.queue…</code><br><small>messages</small></span>
        <span class="chip">🗂️ <strong>Tables</strong> · <code>stcontoso.table…</code><br><small>NoSQL entities</small></span>
      </div>
      <div class="note">Delete the account → everything inside is deleted too.</div>
    </div>
    <div class="box" style="flex: 1 1 160px">
      <div class="lbl">💿 Managed disk</div>
      Its <strong>own resource</strong> (attached to a VM). Azure manages the storage behind it, so it's <strong>not inside your storage account</strong>.
    </div>
  </div>
</div>

### SMB vs NFS

*What are SMB and NFS?* Both are **network file-sharing protocols**: the "language" a computer speaks to open files on a share as if they were a local drive.

| | **SMB** (Server Message Block) | **NFS** (Network File System) |
|---|---|---|
| World | The **Windows** way of sharing files (`\\server\share`, mapped as drive `Z:`) | The **Linux/Unix** way (`mount server:/share /mnt/data`) |
| Clients for Azure Files | **Windows, Linux, macOS** | **Linux** only |
| Azure Files media | HDD (standard) **and** SSD (premium) | **SSD (premium) only** |
| Redundancy (Azure Files) | LRS, ZRS, GRS, GZRS | LRS, ZRS |
| Reachable over the internet? | Yes (SMB 3.x, port 445, encrypted) | **No**: only from restricted networks (service or private endpoint) |

- One file share speaks **either** SMB **or** NFS, never both. A storage account can hold SMB and NFS shares side by side.
- **Azure File Sync** works with **SMB** shares, and the local server must be **Windows Server**.

::: tip Remember
**S**MB = **S**hared drive on Windows (`Z:`). **N**FS = **N**ix (Linux) mounts.
:::

### Structured vs unstructured data

Not tested by name, but questions describe the data and expect you to pick the service.

| | **Structured** | **Unstructured** |
|---|---|---|
| Shape | **Rows and columns** with a fixed schema (a data model) | **No** row/column shape, **no** data model |
| Examples | Excel sheet, relational database (customers ↔ orders) | **Images, videos**, PDFs, audio, social-media posts, log files |
| Azure answer | **Azure SQL Database** (relational). **Table storage** = "structured **NoSQL**": key/attribute rows **without** a fixed schema | **Blob storage** |

::: danger EXAM TRAP: "structured" doesn't mean SQL
Microsoft calls Table storage "**structured NoSQL** data". If the question says **relational**, **joins** or **SQL queries**, the answer is **Azure SQL Database**, not Table storage.
:::

## Storage account types

| Account type | Supported services | Redundancy options | Use it for |
|---|---|---|---|
| **Standard general-purpose v2** | **Blob** (incl. Data Lake Storage), **Queue**, **Table**, **Azure Files** | **LRS, GRS, RA-GRS, ZRS, GZRS, RA-GZRS** (all six) | **Most scenarios** (Microsoft's recommended default) |
| **Premium block blobs** | Blob storage (incl. Data Lake), block and append blobs | **LRS, ZRS** | **High transaction rates**, **small objects**, **consistently low latency** |
| **Premium file shares** | **Azure Files only** | **LRS, ZRS** | High-performance file shares. Supports **both SMB and NFS** shares |
| **Premium page blobs** | **Page blobs only** | **LRS only** | Premium page blob scenarios (for example VHD-style random read/write) |

- **Standard** = HDD-backed, cheaper. **Premium** = **SSD**-backed, low latency.
- **Premium accounts have no geo-redundant (GRS/GZRS) options.**
- **Premium page blobs = LRS only.**
- **NFS** Azure file shares need a **premium file shares** account.

### Storage account names

- **Between 3 and 24 characters.**
- **Lowercase letters and numbers only.** No uppercase, hyphens or underscores.
- **Globally unique across all of Azure**, because the name becomes part of the public endpoint URL.

::: danger EXAM TRAP: valid storage account names
- `Contoso-Data01` → invalid (uppercase and hyphen)
- `ct` → invalid (only 2 characters)
- `contosodata01` → valid (if no one else in Azure has it)
:::

## Storage tiers

Access tiers apply to **block blob** data. They trade **storage cost** against **access cost** and **latency**.

<div class="sb-diagram">
  <div class="costbars">
    <div>
      <div class="cap">💾 Storage cost (per GB per month)</div>
      <div class="bars">
        <span>🔥 Hot</span><span class="track"><span class="bar" style="width:100%"></span></span>
        <span>❄️ Cool</span><span class="track"><span class="bar" style="width:55%"></span></span>
        <span>🧊 Cold</span><span class="track"><span class="bar" style="width:28%"></span></span>
        <span>🗃️ Archive</span><span class="track"><span class="bar" style="width:9%"></span></span>
      </div>
    </div>
    <div>
      <div class="cap">📖 Access cost (reading and writing)</div>
      <div class="bars">
        <span>🔥 Hot</span><span class="track"><span class="bar acc" style="width:9%"></span></span>
        <span>❄️ Cool</span><span class="track"><span class="bar acc" style="width:28%"></span></span>
        <span>🧊 Cold</span><span class="track"><span class="bar acc" style="width:55%"></span></span>
        <span>🗃️ Archive</span><span class="track"><span class="bar acc" style="width:100%"></span></span>
      </div>
    </div>
  </div>
  <div class="note">Illustrative, not to scale: the two bars are <strong>mirror images</strong>. Cheaper to keep = more expensive to read. Archive adds <strong>hours</strong> of waiting on top.</div>
</div>

| | **Hot** | **Cool** | **Cold** | **Archive** |
|---|---|---|---|---|
| Use for | Data accessed **frequently** | **Infrequently** accessed | **Rarely** accessed, but needs **fast** retrieval | **Rarely** accessed, **flexible latency** (hours) |
| **Minimum storage duration** | **None** | **30 days** | **90 days** | **180 days** |
| Online / offline | Online | Online | Online | **Offline** |
| Latency (time to first byte) | Milliseconds | Milliseconds | Milliseconds | **Hours** (must **rehydrate** first) |
| Storage cost | **Highest** | Lower | Lower still | **Lowest** |
| Access cost | **Lowest** | Higher | Higher still | **Highest** |
| Can be the **account default**? | Yes (the default for new accounts) | Yes | Yes | **No** |
| Example | Website images | Customer invoices | Older data kept for compliance | Long-term backups |

Key rules:

- **Hot, Cool and Cold can be set at the account level** (the "default access tier"). **Archive can't be set at the account level.** Set it **per blob**.
- **All four tiers can be set at the blob level**, during or after upload.
- **Early deletion charge:** deleting, overwriting or moving a blob out of Cool before 30 days, Cold before 90 days or Archive before 180 days incurs a **prorated** charge for the remaining days.
- **Archive is offline.** You can't read or modify an archived blob. You must first **rehydrate** it to Hot, Cool or Cold, which **can take up to 15 hours** (standard priority). High priority can finish **in under one hour** for blobs under 10 GB.
- **Archive is supported only on LRS, GRS and RA-GRS accounts**, not ZRS, GZRS or RA-GZRS.
- **Lifecycle management** policies can move blobs between tiers automatically (for example "move to Cool after 30 days without access, to Archive after 180"), or **delete** them at the end of their life. They **can't rehydrate** a blob out of Archive. That's a manual (or scripted) Set Blob Tier / Copy Blob.
- Tiers only exist for **block blobs**. You can't tier **page blobs** (VM disks) or **append blobs**.
- Newer feature, unlikely on AZ-900: **smart tier** moves data between Hot, Cool and Cold automatically based on usage.

### Cool or cold? {#cool-or-cold}

*When do you use cool and when cold?* Microsoft actually lists the **same example scenarios** for both (short-term backups, older datasets that must still open instantly). Both are online, with millisecond access. Two questions decide it:

| Ask yourself | → **Cool** | → **Cold** |
|---|---|---|
| How often is it read? | **Infrequently** (think: about monthly) | **Rarely** (think: a few times a year) |
| How long will it stay in that tier? | **At least 30 days** | **At least 90 days**. Delete it sooner and you pay the remaining days anyway |

<div class="sb-diagram">
  <div class="flow"><div class="node">📄 New blob</div><div class="arrow">read daily / weekly</div><div class="node">🔥 Hot</div></div>
  <div class="flow"><div class="node">📄 Older data</div><div class="arrow">read ~monthly · kept 30+ days</div><div class="node">❄️ Cool</div></div>
  <div class="flow"><div class="node">📄 Old data</div><div class="arrow">read a few times a year · kept 90+ days · must open <strong>instantly</strong></div><div class="node">🧊 Cold</div></div>
  <div class="flow"><div class="node">📄 Ancient data</div><div class="arrow">almost never read · kept 180+ days · <strong>hours</strong> of waiting is OK</div><div class="node">🗃️ Archive</div></div>
</div>

::: tip Remember
On the exam, find the two clues in the question: **how often** it's accessed (frequently / infrequently / rarely) and **how fast** it must come back (milliseconds vs hours). Then check the **minimum days** fit.
:::

::: tip Remember
**30 → 90 → 180**: each colder tier **roughly doubles or triples** the minimum days. Cool = 1 month, Cold = 3 months, Archive = 6 months.
:::

::: danger EXAM TRAP: Cold vs Archive
"Rarely accessed but must be available **immediately** (milliseconds)" → **Cold** (online).
"Rarely accessed; retrieval can take **hours**" → **Archive** (offline, rehydration).
:::

::: danger EXAM TRAP: Archive as the default tier
"You can set a storage account's default access tier to Archive." → **No.** Only Hot, Cool or Cold.
:::

::: danger EXAM TRAP: lifecycle management goes one way
"A lifecycle management policy can automatically move an archived blob back to Hot when it's needed." → **No.** Lifecycle policies tier **down** (and delete). Getting out of Archive is a **rehydration** you start yourself.
:::

## Redundancy options

Azure Storage **always keeps three copies in the primary region**. The options differ in **where** those copies are and whether there's a **secondary region**.

<div class="sb-diagram">
  <div class="cap">LRS: 3 copies, one datacenter</div>
  <div class="flow"><div class="node">Primary region<div class="sites"><span class="site">🏢 DC · 📄📄📄</span></div></div></div>
  <div class="cap">ZRS: 3 copies, one per availability zone</div>
  <div class="flow"><div class="node">Primary region<div class="sites"><span class="site">Zone 1 · 📄</span><span class="site">Zone 2 · 📄</span><span class="site">Zone 3 · 📄</span></div></div></div>
  <div class="cap">GRS: LRS here + LRS in the paired region = 6</div>
  <div class="flow"><div class="node">Primary region<div class="sites"><span class="site">🏢 DC · 📄📄📄</span></div></div><div class="arrow backbone">asynchronous copy</div><div class="node">Paired region<div class="sites"><span class="site">🏢 DC · 📄📄📄</span></div></div></div>
  <div class="cap">GZRS: ZRS here + LRS in the paired region = 6</div>
  <div class="flow"><div class="node ok">Primary region<div class="sites"><span class="site">Zone 1 · 📄</span><span class="site">Zone 2 · 📄</span><span class="site">Zone 3 · 📄</span></div></div><div class="arrow backbone">asynchronous copy</div><div class="node">Paired region<div class="sites"><span class="site">🏢 DC · 📄📄📄</span></div></div></div>
  <div class="note">Inside the primary region the copies are <strong>synchronous</strong>. The trip to the paired region is <strong>asynchronous</strong>. The secondary is <strong>always LRS</strong>, even for GZRS.</div>
</div>

| Option | Primary region | Secondary region | **Total copies** | Durability (per year) | Survives | Read from secondary? |
|---|---|---|:-:|---|---|---|
| **LRS** (locally redundant) | 3 copies **in one datacenter** | none | **3** | ≥ **11 nines** (99.999999999%) | Drive or rack failure | (n/a) |
| **ZRS** (zone-redundant) | 3 copies across **3 availability zones** (synchronous) | none | **3** | ≥ **12 nines** | A **zone (datacenter)** outage | (n/a) |
| **GRS** (geo-redundant) | **LRS** (3 copies, one datacenter) | **LRS** in the **paired** region (asynchronous) | **6** | ≥ **16 nines** | A **region** outage (after failover) | **No** (only after failover) |
| **RA-GRS** | LRS | LRS | **6** | ≥ 16 nines | Region outage | **Yes, anytime** |
| **GZRS** (geo-zone-redundant) | **ZRS** (3 zones) | **LRS** in the paired region | **6** | ≥ **16 nines** | **Zone and region** outages | **No** (only after failover) |
| **RA-GZRS** | ZRS | LRS | **6** | ≥ 16 nines | Zone and region outages | **Yes, anytime** |

- Primary-region replication is **synchronous**. Replication to the secondary region is **asynchronous**, so recent writes can be lost if the primary is destroyed. The **RPO is typically under 15 minutes**, with **no SLA** on replication time.
- **The secondary region is always the paired region** for GRS/GZRS. You don't choose it.
- **The secondary region always uses LRS** (3 copies in one datacenter), even for GZRS.
- **LRS** = cheapest, least protection. **GZRS / RA-GZRS** = Microsoft's recommendation for **maximum** consistency, durability, availability and DR.
- ZRS is recommended for in-region high availability and when data must **stay within a country/region**.

### The read-access variants (RA-) {#the-read-access-variants-ra}

::: warning Correction
Courses often teach *four* options for the exam. The four are the **building blocks**, but the AZ-900 module also uses **RA-GRS** and **RA-GZRS**: **read access** to the secondary region **at any time**, not only after a failover. In the portal they aren't separate list items. You pick **GRS** or **GZRS** and tick **"Make read access to data available in the event of regional unavailability"** ([see the demo](./demo-create-storage)). So expect **six** names on the exam.
:::

::: tip Remember
- Copies: **L/Z = 3**, **G/GZ = 6** (3 + 3).
- **"RA-" = Read Access to the secondary.** Without "RA-", the secondary can't be read until a failover happens.
- **Z** = **Z**ones in the primary region. **G** = a second **G**eography (region).
:::

::: danger EXAM TRAP: copy counts and the secondary's layout
- "GZRS stores 6 copies across 6 availability zones" → **No.** It's 3 copies across 3 zones in the primary **plus 3 copies in a single datacenter (LRS)** in the secondary.
- "ZRS protects against a regional outage" → **No.** Only zone outages. For regional protection you need **GRS/GZRS**.
- "With GRS you can read data from the secondary region at any time" → **No.** That's **RA-GRS**.
:::

## Moving files

### Which file tool? {#which-file-tool}

An easy way to tell them apart: look at **how the person works** and **where the files live**:

<div class="sb-diagram">
  <div class="cap">⌨️ AzCopy: you TYPE a command</div>
  <div class="flow"><div class="node">💻 Terminal / script<small><code>azcopy copy …</code> · <code>azcopy sync …</code></small></div><div class="arrow">one-way: source → destination</div><div class="node">🗄️ Blobs or file shares</div></div>
  <div class="cap">🖱️ Azure Storage Explorer: you CLICK in an app</div>
  <div class="flow"><div class="node">🖥️ Desktop app<small>Windows · macOS · Linux</small></div><div class="arrow">upload · download · move between accounts (AzCopy under the hood)</div><div class="node">🗄️ Blobs, files (and queues, tables)</div></div>
  <div class="cap">🔄 Azure File Sync: an on-prem Windows file server STAYS in sync</div>
  <div class="flow"><div class="node">🏢 Windows Server<small>local cache · users keep using <code>\\fileserver</code></small></div><div class="arrow backbone both">two-way, automatic, ongoing · cloud tiering</div><div class="node">📁 Azure Files share<small>the central copy</small></div></div>
</div>

::: tip Remember
- Az**Copy** = **C**opy from the **C**ommand line. One job, one direction.
- Storage **Explorer** = like Windows File **Explorer**: a **GUI** you click through.
- File **Sync** = it **syncs**: **bidirectional**, keeps running, and **Windows Server** is in the question.
:::

::: info Keywords
"script", "command-line", "automate a copy" → **AzCopy** · "graphical", "GUI", "browse" → **Storage Explorer** · "on-premises **Windows file server**", "bidirectional", "cache", "cloud tiering" → **Azure File Sync** · "**40+ TB**", "slow or no network" → **Data Box** (next section)
:::

| Tool | What it is | Direction | Pick it when… |
|---|---|---|---|
| **AzCopy** | **Command-line utility** to copy blobs or files to/from storage accounts, between accounts, and even **from other cloud providers** | Upload, download, copy, and **sync**, but **sync is ONE-direction only** (source → destination) | "**scripted**", "**command line**", "automate a copy job" |
| **Azure Storage Explorer** | **Standalone GUI app** for **Windows, macOS and Linux** to manage files and blobs. **Uses AzCopy on the back end** | Upload, download, move between accounts | "**graphical interface**", "drag-and-drop", "browse storage accounts" |
| **Azure File Sync** | Centralizes file shares in **Azure Files** while keeping a **local Windows Server** as a cache | **Bidirectional** sync between Windows Server and Azure Files | "keep an **on-prem Windows file server** in sync with Azure", "**cloud tiering**", "**multiple caches** worldwide" |

Azure File Sync details:

- Install the agent on a **Windows Server**. Clients keep accessing it locally with any protocol available on Windows Server (**SMB, NFS, FTPS**).
- **Cloud tiering**: frequently accessed files stay on the local server; infrequently accessed files stay in the cloud until someone requests them.
- **As many caches as you need** around the world.
- **Fast disaster recovery**: replace a failed local server by installing File Sync on a new server, which then syncs back.

::: danger EXAM TRAP: AzCopy sync is one-way
"AzCopy synchronizes files bidirectionally based on timestamps." → **No.** AzCopy sync copies **one direction** (source → destination). **Bidirectional** sync = **Azure File Sync**.
:::

::: danger EXAM TRAP: Storage Explorer vs AzCopy
Storage Explorer is the **GUI**; AzCopy is the **CLI**. Storage Explorer **uses AzCopy under the hood**, not the other way round.
:::

## Migration options

### Azure Migrate

**Azure Migrate** is a service that helps you migrate **from an on-premises environment to the cloud**. It's a **hub** that manages the **assessment and migration** of your on-premises datacenter to Azure. It does **real-time (online)** migration over the network.

- **Unified migration platform**: one portal to start, run and track your migration.
- **Range of tools** for **discovery, assessment and migration**, plus integration with **ISV (third-party)** tools.
- **Integrated tools**:
  - **Azure Migrate: Discovery and assessment**: discover and assess on-prem servers (VMware, Hyper-V, physical) for readiness, right-sizing and cost.
  - **Azure Migrate: Server Migration** (migration and modernization): migrate VMware VMs, Hyper-V VMs, physical servers and other clouds' VMs to Azure.
  - **Data Migration Assistant**: assess SQL Server for migration (compatibility and feature issues).
  - **Azure Database Migration Service**: migrate on-prem databases to Azure (VMs, SQL Database, SQL Managed Instance).
  - **Web app migration assistant**: assess on-prem websites for migration to **Azure App Service**.
  - **Azure Data Box**: move large amounts of **offline** data.

### Azure Data Box

**Azure Data Box** is a **physical migration service**. Microsoft **ships you a rugged, encrypted storage device**; you copy data onto it and ship it back, and Microsoft uploads it into your storage account. It's **asynchronous (offline)** migration.

- Order and track it **in the Azure portal**. Set it up with a **local web UI**.
- It works for both **import into Azure** and **export out of Azure**.
- Ideal for **large datasets (more than ~40 TB)** when **network connectivity is limited or non-existent** (or would take too long or cost too much).
- Data on the device is **AES-256 encrypted**. After upload (import), or when the device returns (export), the disks are **wiped to NIST 800-88r1** standards.

Use cases:

| Import (into Azure) | Export (out of Azure) |
|---|---|
| **One-time migration** of a large amount of on-prem data (for example a media library on offline tapes) | **Disaster recovery**: restore a copy of Azure data to on-premises |
| **Initial bulk transfer** (seed), followed by incremental transfers over the network | **Security/regulatory requirements** to export data out of Azure |
| **Periodic uploads** of large generated data (for example video from oil rigs or wind farms) | **Migrate back** to on-premises or to another cloud provider |

The Data Box family:

| Device | Capacity | Import / export | Status |
|---|---|---|---|
| **Data Box** (the AZ-900 module's device) | **80 TB usable** (100 TB raw, RAID 5) | **Import and export** | Being replaced region by region by the next-gen devices |
| **Data Box (next-gen)** | **120 TB** or **525 TB** usable | Import and export | Current generation |
| **Data Box Disk** | 1–5 SSDs of 8 TB each (**~35 TB usable per order**), USB/SATA | **Import ONLY** | Available |
| **Data Box Heavy** | ~1 PB raw | (was import and export) | **Retired**: no longer available to order |

::: warning Correction
Older study material says "Data Box Heavy, 1 PB", and that the **whole Data Box family supports import and export**. Per current learn.microsoft.com, **Data Box Heavy is retired**, and **Data Box Disk supports import only**. Only **Data Box** itself supports **export**. The AZ-900 Learn module still quotes the **80 TB usable** Data Box, so that's the number to expect on the exam.
:::

### Azure Migrate vs Data Box

<div class="sb-diagram">
  <div class="cap">🧭 Azure Migrate: a hub (software), migrates over the network</div>
  <div class="flow"><div class="node">🔍 Discover<small>on-prem servers, DBs, web apps</small></div><div class="arrow">then</div><div class="node">📊 Assess<small>readiness · right-size · cost</small></div><div class="arrow">then</div><div class="node">🚚 Migrate<small>online, over the network</small></div><div class="arrow backbone">→</div><div class="node ok">☁️ Azure</div></div>
  <div class="cap">📦 Azure Data Box: a physical device, migrates by courier</div>
  <div class="flow"><div class="node">🛒 Order<small>in the Azure portal</small></div><div class="arrow">shipped to you</div><div class="node">💾 Copy data on-site<small>local network, AES-256</small></div><div class="arrow">ship back</div><div class="node">🏭 Microsoft uploads<small>to your storage account</small></div><div class="arrow">then</div><div class="node ok">🧽 Device wiped<small>NIST 800-88r1</small></div></div>
</div>

| | **Azure Migrate** | **Azure Data Box** |
|---|---|---|
| Kind | **Software hub / service** | **Physical device** shipped to you |
| Transfer | **Online / real-time** over the network | **Offline / asynchronous** by courier |
| Moves | **Servers, databases, web apps** (infrastructure, apps and data), with **discovery and assessment** first | **Raw data** (files/blobs), lots of it |
| Pick it when… | "**discover and assess** on-prem servers", "**migrate VMs**", "**single hub** for migration" | "**80 TB**", "**limited bandwidth**", "no network connectivity", "**export** data out of Azure" |

::: danger EXAM TRAP: Data Box doesn't assess anything
**Data Box moves data; it doesn't discover or assess servers.** Assessing readiness and costs of on-prem VMs is **Azure Migrate: Discovery and assessment**.
Conversely, Azure Migrate **lists Data Box** as one of its integrated tools for **offline** data transfer.
:::

## Quick self-check

1. A legacy app needs a shared drive over **SMB** that several VMs mount at once. → *Azure Files*
2. Blobs must be kept 7 years, are almost never read, and retrieval can take hours. Cheapest tier? → *Archive*
3. Minimum storage days for Cool / Cold / Archive? → *30 / 90 / 180*
4. How many copies does GZRS keep, and where? → *6: 3 across 3 zones in the primary + 3 (LRS) in the paired region*
5. You need to **read** data from the secondary region without waiting for a failover. → *RA-GRS or RA-GZRS*
6. Keep an on-prem Windows file server in **two-way** sync with Azure Files, with cloud tiering. → *Azure File Sync*
7. Copy 70 TB to Azure from a site with a slow WAN link. → *Azure Data Box*
8. Assess 300 on-prem VMware VMs for Azure readiness and cost. → *Azure Migrate*
9. Valid storage account name: `Sales_Data`, `salesdata2026`, `sd`? → *salesdata2026*
10. Linux servers must mount a file share by using **NFS**. Which service and account type? → *Azure Files on a premium (SSD) file shares account*
11. Can a lifecycle policy bring an archived blob back to Hot? → *No. Rehydration is started manually or by script*
12. In the portal, how do you create an RA-GRS account? → *Redundancy = GRS + tick the "read access" checkbox*
13. Is a VM's managed disk stored inside your storage account? → *No. It's a separate resource that Azure manages*

Want more? Head to the [Drill](/exam/drill?topic=storage-redundancy).

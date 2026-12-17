import type { Demo } from './types'

const C = '/notes/2-architecture-services/core-architecture'
const NET = '/notes/2-architecture-services/networking'
const STO = '/notes/2-architecture-services/storage'
const ID = '/notes/2-architecture-services/identity-security'
const COST = '/notes/3-management-governance/cost-management'
const GOV = '/notes/3-management-governance/governance-compliance'
const TOOLS = '/notes/3-management-governance/tools-deployment'

const demo: Demo = {
  id: 'create-storage-account',
  title: 'Create a storage account',
  breadcrumb: ['Home', 'Storage accounts', 'Create a storage account'],
  intro: 'This mirrors the Azure portal\'s storage account wizard (tabs and fields as documented on learn.microsoft.com). Fields marked 🎓 are linked to an exam concept: click them.',
  resourceGroup: 'rg-demo-storage',
  tabs: [
    {
      name: 'Basics',
      intro: 'Azure Storage is a Microsoft-managed service providing cloud storage that is highly available, secure, durable, scalable, and redundant.',
      sections: [
        {
          title: 'Project details',
          fields: [
            {
              label: 'Subscription', value: 'Pay-As-You-Go', kind: 'select',
              exam: { text: 'The storage account is billed to **this subscription**. Every resource lives in exactly one subscription.', link: `${C}#subscriptions`, linkText: 'Subscriptions' },
            },
            {
              label: 'Resource group', value: '(New) rg-demo-storage', kind: 'select', help: 'Create new',
              exam: { text: 'Same as for a VM: the **lifecycle container**. Try the **delete experiment** at the end of this demo.', link: `${C}#what-does-a-common-lifecycle-mean`, linkText: 'Common lifecycle' },
            },
          ],
        },
        {
          title: 'Instance details',
          fields: [
            {
              label: 'Storage account name', value: 'stdemoaz9002026', kind: 'text',
              help: 'Storage account names must be between 3 and 24 characters in length and may contain numbers and lowercase letters only. The name must be unique across Azure.',
              exam: { text: 'The name becomes part of the **public URL**: `https://stdemoaz9002026.blob.core.windows.net`. That\'s why it must be **globally unique** and use only **lowercase letters and numbers, 3–24 characters**. `St-Demo` would be rejected (uppercase **and** a hyphen).', link: `${STO}#storage-account-names`, linkText: 'Naming rules' },
            },
            {
              label: 'Region', value: '(Europe) West Europe', kind: 'select',
              options: ['(Europe) West Europe', '(Europe) North Europe', '(Europe) Sweden Central', '(US) East US'],
              exam: { text: 'The **primary region**. If you choose a geo-redundant option below (GRS/GZRS), the **secondary** is automatically its **paired region** (West Europe ↔ North Europe). **You don\'t choose it.**', link: `${STO}#redundancy-options`, linkText: 'Redundancy & paired region' },
            },
            {
              label: 'Preferred storage type', value: 'Azure Blob Storage or Azure Data Lake Storage Gen 2', kind: 'select',
              options: ['Azure Blob Storage or Azure Data Lake Storage Gen 2', 'Azure Files', 'Tables', 'Queues'],
              help: 'Choosing a preferred storage type doesn\'t limit you from using any other services inside the storage account.',
              exam: { text: 'This only tailors the guidance in the wizard. **One general-purpose v2 account holds all four data services: Blobs, Files, Queues and Tables.** Managed **disks** aren\'t in this list: they\'re a separate resource you create with a VM.', link: `${STO}#what-lives-in-a-storage-account`, linkText: 'What lives in a storage account' },
            },
            {
              label: 'Performance', value: 'Standard', kind: 'radio', options: ['Standard', 'Premium'],
              help: 'Standard: Recommended for most scenarios (general-purpose v2 account). Premium: Recommended for scenarios that require low latency.',
              exam: { text: '**Standard** = general-purpose v2 (HDD-backed, all services, **all six redundancy options**). **Premium** = **SSD**, low latency, and you then pick **block blobs**, **file shares** or **page blobs**. **Premium accounts have no geo-redundancy** (LRS/ZRS only, page blobs LRS only).', link: `${STO}#storage-account-types`, linkText: 'Account types' },
            },
            {
              label: 'Redundancy', value: 'Geo-redundant storage (GRS)', kind: 'select',
              options: ['Locally-redundant storage (LRS)', 'Geo-redundant storage (GRS)', 'Zone-redundant storage (ZRS)', 'Geo-zone-redundant storage (GZRS)'],
              exam: { text: 'The **four** building blocks:\n• **LRS**: 3 copies in **one datacenter**.\n• **ZRS**: 3 copies across **3 availability zones**.\n• **GRS**: LRS + 3 more copies (LRS) in the **paired region** = **6**.\n• **GZRS**: ZRS + 3 more copies (LRS) in the paired region = **6**.\nNotice there\'s **no "RA-GRS" in this list**. See the checkbox below.', link: `${STO}#redundancy-options`, linkText: 'Redundancy options' },
            },
            {
              label: 'Make read access to data available in the event of regional unavailability.', value: '', kind: 'check', checked: true,
              exam: { text: 'This checkbox is the **"RA-"**. GRS + this box = **RA-GRS**, GZRS + this box = **RA-GZRS**: you can **read** from the secondary region **at any time**, without waiting for a failover. Without it, the secondary copy is only readable **after** a failover. That\'s why the exam has **six** options, not four.', link: `${STO}#the-read-access-variants-ra`, linkText: 'RA- variants' },
            },
          ],
        },
      ],
    },
    {
      name: 'Advanced',
      intro: 'Configure additional options. Some can be changed after creation; others (like hierarchical namespace) only at creation time.',
      sections: [
        {
          title: 'Data Lake Storage',
          fields: [
            {
              label: 'Enable hierarchical namespace', value: '', kind: 'check', checked: false,
              help: 'The Data Lake Storage hierarchical namespace accelerates big data analytics workloads and enables file-level access control lists (ACLs).',
              exam: { text: 'Ticking this turns Blob storage into **Azure Data Lake Storage Gen2**: blob storage **plus a real folder hierarchy**, for **big-data analytics**. Same account, same blobs, extra capability.', link: `${STO}#azure-storage-services`, linkText: 'Storage services' },
            },
          ],
        },
        {
          title: 'Blob storage',
          fields: [
            { label: 'Enable SFTP', value: '', kind: 'check', checked: false },
            {
              label: 'Enable network file system v3', value: '', kind: 'check', checked: false,
              exam: { text: '**NFS** is the **Linux/Unix** file-sharing protocol (SMB is the Windows one). This box lets Linux machines mount a **blob container** like a folder. For classic **file shares** over NFS you use **Azure Files** on a **premium (SSD)** account instead.', link: `${STO}#smb-vs-nfs`, linkText: 'SMB vs NFS' },
            },
            {
              label: 'Access tier', value: 'Hot', kind: 'radio', options: ['Hot', 'Cool', 'Cold'],
              help: 'The account access tier is the default tier that is inferred by any blob without an explicitly set tier.',
              exam: { text: 'Look closely: **Hot, Cool, Cold, but no Archive.** **Archive can\'t be the account default**; you set it **per blob**. Also: **this GRS account supports Archive**, but a **ZRS / GZRS / RA-GZRS** account wouldn\'t (Archive only works with **LRS, GRS, RA-GRS**).', link: `${STO}#storage-tiers`, linkText: 'Storage tiers' },
            },
          ],
        },
      ],
    },
    {
      name: 'Networking',
      intro: 'Configure network connectivity. These can also be changed after the account is created.',
      sections: [
        {
          title: 'Network access',
          fields: [
            {
              label: 'Public network access', value: 'Enable', kind: 'radio', options: ['Enable', 'Disable', 'Secured by perimeter'],
              exam: { text: 'By default a storage account has a **public endpoint**: reachable over **HTTP/HTTPS from anywhere in the world** (if you have the keys or permissions). Choosing **Disable** and adding a **private endpoint** makes it reachable **only via a private IP** in your VNet.', link: `${NET}#public-and-private-endpoints`, linkText: 'Public vs private endpoints' },
            },
            {
              label: 'Public network access scope', value: 'Enable from selected networks', kind: 'radio', options: ['Enable from all networks', 'Enable from selected networks'],
              help: 'Allow inbound traffic only from specific virtual networks or IP address ranges.',
              exam: { text: '"Selected networks" + a **VNet subnet** = a **service endpoint**: the account keeps its **public** address, but its firewall only accepts traffic from your subnet (over the Azure backbone).', link: `${NET}#public-and-private-endpoints`, linkText: 'Service endpoint' },
            },
            {
              label: 'Private endpoint', value: '+ Create a private endpoint', kind: 'info',
              exam: { text: 'A **private endpoint** gives **this one storage account** a **private IP address** from your VNet (Azure Private Link). Reachable from **on-premises over VPN/ExpressRoute**, with no internet exposure.', link: `${NET}#public-and-private-endpoints`, linkText: 'Private endpoint' },
            },
          ],
        },
        {
          title: 'Network routing',
          fields: [
            { label: 'Routing preference', value: 'Microsoft network routing', kind: 'radio', options: ['Microsoft network routing', 'Internet routing'],
              help: 'Microsoft network routing (default) keeps traffic on the Microsoft global network for as long as possible.' },
          ],
        },
      ],
    },
    {
      name: 'Data protection',
      intro: 'Protect your data from accidental or erroneous deletion or modification.',
      sections: [
        {
          title: 'Recovery',
          fields: [
            { label: 'Enable point-in-time restore for containers', value: '', kind: 'check', checked: false },
            {
              label: 'Enable soft delete for blobs', value: 'Days to retain deleted blobs: 7', kind: 'check', checked: true,
              exam: { text: '**Redundancy is not a backup.** LRS/ZRS/GRS copy **every change**, including an accidental delete, to all copies within seconds (or minutes for the secondary). **Soft delete** keeps deleted blobs recoverable for N days. Microsoft recommends **at least 7**.', link: `${STO}#redundancy-options`, linkText: 'Redundancy options' },
            },
            { label: 'Enable soft delete for containers', value: 'Days to retain deleted containers: 7', kind: 'check', checked: true },
            { label: 'Enable soft delete for file shares', value: 'Days to retain deleted file shares: 7', kind: 'check', checked: true },
          ],
        },
        {
          title: 'Tracking',
          fields: [
            { label: 'Enable versioning for blobs', value: '', kind: 'check', checked: false, help: 'Automatically keeps previous versions of a blob when it is overwritten.' },
            { label: 'Enable blob change feed', value: '', kind: 'check', checked: false },
          ],
        },
      ],
    },
    {
      name: 'Security',
      intro: 'Configure security settings that affect how the storage account is accessed.',
      sections: [
        {
          title: 'Security',
          fields: [
            {
              label: 'Require secure transfer for REST API operations', value: '', kind: 'check', checked: true,
              exam: { text: 'Storage is reached over **HTTP or HTTPS** (that\'s how Blobs, Queues and Tables are accessed). This box rejects plain **HTTP**: only **HTTPS** gets in. Data **in transit** is encrypted.', link: `${STO}#azure-storage-services`, linkText: 'Storage services' },
            },
            { label: 'Allow enabling anonymous access on individual containers', value: '', kind: 'check', checked: false,
              help: 'When enabled, a container can be made publicly readable by anyone with the URL.' },
            {
              label: 'Enable storage account key access', value: '', kind: 'check', checked: true,
              exam: { text: 'Two ways to authorize: the **account keys** (one key = full access to everything) or **Microsoft Entra ID** identities + **RBAC** roles (least privilege). Microsoft recommends **Entra ID**; untick this box to disable keys entirely.', link: `${ID}#microsoft-entra-id`, linkText: 'Microsoft Entra ID' },
            },
            { label: 'Default to Microsoft Entra authorization in the Azure portal', value: '', kind: 'check', checked: false },
            { label: 'Minimum TLS version', value: 'Version 1.2', kind: 'select' },
          ],
        },
        {
          title: 'Microsoft Defender for Storage',
          fields: [
            {
              label: 'Enable Defender for Storage', value: '', kind: 'check', checked: false,
              exam: { text: 'Part of **Microsoft Defender for Cloud**: detects **unusual access** and **malware uploads** to the account. One more layer of **defense-in-depth**.', link: `${ID}#microsoft-defender-for-cloud`, linkText: 'Defender for Cloud' },
            },
          ],
        },
      ],
    },
    {
      name: 'Encryption',
      sections: [
        {
          title: 'Encryption',
          fields: [
            {
              label: 'Encryption type', value: 'Microsoft-managed keys (MMK)', kind: 'radio', options: ['Microsoft-managed keys (MMK)', 'Customer-managed keys (CMK)'],
              exam: { text: '**All data in Azure Storage is encrypted at rest automatically**: you can\'t turn it off. The only choice is **who manages the key**: Microsoft (default) or you (**customer-managed key** stored in **Azure Key Vault**).', link: `${STO}#azure-storage-services`, linkText: 'Storage services' },
            },
            { label: 'Enable support for customer-managed keys', value: 'Blobs and files only', kind: 'radio', options: ['Blobs and files only', 'All service types (blobs, files, tables, and queues)'] },
            { label: 'Enable infrastructure encryption', value: '', kind: 'check', checked: false, help: 'Encrypts data a second time, at the infrastructure level ("double encryption").' },
          ],
        },
      ],
    },
    {
      name: 'Tags',
      intro: 'Tags are name/value pairs that enable you to categorize resources and view consolidated billing.',
      sections: [
        {
          title: 'Tags',
          fields: [
            {
              label: 'environment', value: 'demo', kind: 'text',
              exam: { text: '**Tags** group **costs** in Cost Management. Remember: tags on the **resource group** are **not inherited** by the storage account.', link: `${COST}#tags-are-not-inherited`, linkText: 'Tags' },
            },
            { label: 'costcenter', value: '4410', kind: 'text' },
          ],
        },
      ],
    },
    {
      name: 'Review + create',
      sections: [
        {
          title: '✅ Validation passed',
          fields: [
            { label: 'Basics', value: 'Standard · Geo-redundant storage (GRS) with read access = RA-GRS · West Europe', kind: 'info' },
            { label: 'Advanced', value: 'Default access tier: Hot · Hierarchical namespace: Disabled', kind: 'info' },
            {
              label: 'Cost', value: 'No fixed price: you pay per GB stored, per operation and for data transfer', kind: 'info',
              exam: { text: 'An empty storage account costs **almost nothing**: **consumption-based** pricing. The bill depends on **GB stored × tier**, **redundancy** (GZRS > GRS > ZRS > LRS), **operations** (reads/writes) and **outbound data transfer**.', link: `${STO}#storage-tiers`, linkText: 'Tiers & cost' },
            },
            {
              label: 'Download a template for automation', value: 'link at the bottom of the page', kind: 'info',
              exam: { text: 'As with the VM: the portal sends a **JSON ARM template** to **Azure Resource Manager**. Download it to create the same account again with code: **infrastructure as code**.', link: `${TOOLS}#azure-resource-manager-arm`, linkText: 'ARM & IaC' },
            },
          ],
        },
      ],
    },
  ],
  resources: [
    { icon: '🗄️', name: 'stdemoaz9002026', type: 'Storage account (StorageV2, RA-GRS)', note: 'ONE resource. Containers, file shares, queues and tables are created inside it later, and all live inside this account.', goesWithMain: true, main: true },
  ],
  deleteMainLabel: 'Delete the storage account',
  afterDeleteMain: `The account **and every blob, file share, queue and table inside it** are gone. **Soft delete doesn't help here**: it protects blobs and containers *inside* an account, not the account itself. Recovering a deleted account is sometimes possible but **not guaranteed**. To prevent this, put a **CanNotDelete resource lock** on the account.`,
  afterDeleteRg: `Same result, plus the empty resource group is gone. Unlike the VM demo (6 resources), a storage account is **one resource** that contains all its data. A **CanNotDelete lock** on the resource group would have blocked both deletes, because **locks are inherited** by everything inside.`,
}

export default demo

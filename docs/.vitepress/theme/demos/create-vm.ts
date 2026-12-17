import type { Demo } from './types'

const C = '/notes/2-architecture-services/core-architecture'
const CMP = '/notes/2-architecture-services/compute'
const NET = '/notes/2-architecture-services/networking'
const STO = '/notes/2-architecture-services/storage'
const ID = '/notes/2-architecture-services/identity-security'
const COST = '/notes/3-management-governance/cost-management'
const MON = '/notes/3-management-governance/monitoring'
const TOOLS = '/notes/3-management-governance/tools-deployment'
const CC = '/notes/1-cloud-concepts'

const demo: Demo = {
  id: 'create-vm',
  title: 'Create a virtual machine',
  breadcrumb: ['Home', 'Virtual machines', 'Create a virtual machine'],
  intro: 'This mirrors the Azure portal\'s VM wizard. Fields marked 🎓 are linked to an exam concept: click them.',
  resourceGroup: 'rg-demo-vm',
  tabs: [
    {
      name: 'Basics',
      intro: 'Create a virtual machine that runs Linux or Windows. Select an image from Azure Marketplace or use your own customized image.',
      sections: [
        {
          title: 'Project details',
          intro: 'Select the subscription to manage deployed resources and costs. Use resource groups like folders to organize and manage all your resources.',
          fields: [
            {
              label: 'Subscription', value: 'Pay-As-You-Go', kind: 'select',
              exam: { text: 'Every resource lives in **exactly one subscription**: the **billing** boundary (who gets the invoice) and an **access-control** boundary.', link: `${C}#subscriptions`, linkText: 'Subscriptions' },
            },
            {
              label: 'Resource group', value: '(New) rg-demo-vm', kind: 'select', help: 'Create new',
              exam: { text: 'The **lifecycle container**. The VM and everything it needs (disk, NIC, public IP, NSG, VNet) go in here, so deleting the resource group later removes it all. That\'s the "delete experiment" at the end of this demo.', link: `${C}#what-does-a-common-lifecycle-mean`, linkText: 'Common lifecycle' },
            },
          ],
        },
        {
          title: 'Instance details',
          fields: [
            { label: 'Virtual machine name', value: 'vm-demo-01', kind: 'text' },
            {
              label: 'Region', value: '(Europe) West Europe', kind: 'select',
              options: ['(Europe) West Europe', '(Europe) North Europe', '(Europe) Sweden Central', '(US) East US'],
              exam: { text: 'The **region** affects **latency** (close to users), **price** (it differs per region), **compliance** (data residency) and **availability**: not every VM size, and not every availability-zone option, exists in every region.', link: `${C}#regions`, linkText: 'Regions' },
            },
            {
              label: 'Availability options', value: 'Availability zone', kind: 'select',
              options: ['No infrastructure redundancy required', 'Availability zone', 'Virtual machine scale set', 'Availability set'],
              exam: { text: 'Four exam concepts in **one dropdown**:\n• **Availability zone**: survive a **datacenter** failure (VM SLA **99.99%** with VMs in 2+ zones).\n• **Availability set**: spread VMs across **fault and update domains** inside one datacenter (SLA **99.95%**).\n• **Scale set**: **identical VMs that autoscale**.\n• **No redundancy**: a single VM (99.9% with Premium SSD disks).', link: `${CMP}#scale-sets-vs-availability-sets-vs-availability-zones`, linkText: 'Sets vs zones' },
            },
            {
              label: 'Availability zone', value: 'Zone 1', kind: 'select', options: ['Zone 1', 'Zone 2', 'Zone 3'],
              help: 'You can select multiple zones. Selecting multiple zones will create one VM per zone.',
              exam: { text: 'Pinning a VM to a zone makes it a **zonal** resource ("you choose the zone"). For high availability, run VMs in **several zones** behind a load balancer, like the zone diagram on the core architecture page.', link: `${C}#availability-zones`, linkText: 'Availability zones' },
            },
            {
              label: 'Security type', value: 'Trusted launch virtual machines', kind: 'select', options: ['Standard', 'Trusted launch virtual machines'],
              exam: { text: 'Secure boot + virtual TPM protect the VM against boot-level malware. This is a control at the **compute** layer of defense-in-depth.', link: `${ID}#defense-in-depth`, linkText: 'Defense-in-depth' },
            },
            {
              label: 'Image', value: 'Ubuntu Server 24.04 LTS - x64 Gen2', kind: 'select',
              options: ['Ubuntu Server 24.04 LTS - x64 Gen2', 'Windows Server 2025 Datacenter - x64 Gen2', 'Windows 11 Enterprise, version 24H2', 'Red Hat Enterprise Linux 9'],
              exam: { text: 'You pick the **operating system**, and from now on **you patch and maintain it**. That\'s what makes a VM **IaaS**: Microsoft runs the hardware, you manage everything from the OS up.', link: `${CC}/service-types#infrastructure-as-a-service-iaas`, linkText: 'IaaS' },
            },
            { label: 'VM architecture', value: 'x64', kind: 'radio', options: ['Arm64', 'x64'] },
            {
              label: 'Run with Azure Spot discount', value: '', kind: 'check', checked: false,
              exam: { text: '**Spot VMs** use Azure\'s spare capacity at up to **90% off**, but they can be **evicted with 30 seconds\' notice** and have **no SLA**. Fine for batch jobs and dev/test, **never** for production.', link: `${CC}/cloud-computing#cloud-pricing-models`, linkText: 'Pricing models' },
            },
            {
              label: 'Size', value: 'Standard_B2s - 2 vcpus, 4 GiB memory', kind: 'select',
              options: ['Standard_B1s - 1 vcpu, 1 GiB memory', 'Standard_B2s - 2 vcpus, 4 GiB memory', 'Standard_D4s_v5 - 4 vcpus, 16 GiB memory', 'Standard_E8s_v5 - 8 vcpus, 64 GiB memory'],
              help: 'The portal shows the price per month next to each size.',
              exam: { text: 'This is the VM\'s **SKU**. Changing to a bigger size later = **scaling up (vertical)**, while adding more VMs = scaling out. The size is the **biggest cost factor** of a VM, and **not every size is available in every region**.', link: `${CC}/benefits#scalability`, linkText: 'Scalability & SKU' },
            },
          ],
        },
        {
          title: 'Administrator account',
          fields: [
            {
              label: 'Authentication type', value: 'SSH public key', kind: 'radio', options: ['SSH public key', 'Password'],
              exam: { text: 'A key pair is much harder to brute-force than a password. Signing in to the **OS** of a VM is your job in IaaS. Signing in to **Azure itself** goes through Microsoft Entra ID (with MFA).', link: `${ID}#authentication-vs-authorization`, linkText: 'Authentication' },
            },
            { label: 'Username', value: 'azureuser', kind: 'text' },
          ],
        },
        {
          title: 'Inbound port rules',
          intro: 'Select which virtual machine network ports are accessible from the public internet.',
          fields: [
            {
              label: 'Public inbound ports', value: 'None', kind: 'radio', options: ['None', 'Allow selected ports'],
              help: 'Selected ports could be e.g. SSH (22), RDP (3389), HTTP (80), HTTPS (443).',
              exam: { text: 'Opening **SSH 22 / RDP 3389 to the whole internet** is a classic risk, and **Microsoft Defender for Cloud** would raise it as a recommendation. Behind the scenes this choice becomes an **NSG rule**.', link: `${ID}#microsoft-defender-for-cloud`, linkText: 'Defender for Cloud' },
            },
          ],
        },
        {
          title: 'Licensing',
          intro: 'Only shown when you pick a Windows image.',
          fields: [
            {
              label: 'Would you like to use an existing Windows Server license?', value: '', kind: 'check', checked: false,
              exam: { text: 'This checkbox is **Azure Hybrid Benefit**: reuse on-premises Windows Server (or SQL Server) licenses that have **Software Assurance**, so you don\'t pay for the license twice. The VM is then billed at the base (Linux) compute rate.', link: `${CC}/cloud-computing#cloud-pricing-models`, linkText: 'Azure Hybrid Benefit' },
            },
          ],
        },
      ],
    },
    {
      name: 'Disks',
      intro: 'Azure VMs have one operating system disk and a temporary disk for short-term storage. You can attach additional data disks.',
      sections: [
        {
          title: 'OS disk',
          fields: [
            { label: 'OS disk size', value: 'Image default (30 GiB)', kind: 'select' },
            {
              label: 'OS disk type', value: 'Premium SSD (locally-redundant storage)', kind: 'select',
              options: ['Premium SSD (locally-redundant storage)', 'Standard SSD (locally-redundant storage)', 'Standard HDD (locally-redundant storage)'],
              exam: { text: 'A managed disk is **Azure Storage** underneath, so it uses the same redundancy names: **LRS = 3 copies in one datacenter** (zone-redundant ZRS disks also exist). **Premium SSD** = fastest and most expensive; **Standard HDD** = cheapest.', link: `${STO}#redundancy-options`, linkText: 'Redundancy' },
            },
            {
              label: 'Delete with VM', value: '', kind: 'check', checked: true,
              exam: { text: 'If ticked, deleting the VM also deletes its OS disk. If **unticked**, the disk stays behind as its own resource and **keeps costing money**. Disks are billed even when the VM is stopped.' },
            },
            {
              label: 'Key management', value: 'Platform-managed key', kind: 'select', options: ['Platform-managed key', 'Customer-managed key', 'Platform-managed and customer-managed keys'],
              exam: { text: 'Managed disks are **encrypted at rest by default**. That\'s protection at the **data** layer of defense-in-depth. With customer-managed keys, you keep the key in Azure Key Vault.', link: `${ID}#defense-in-depth`, linkText: 'Defense-in-depth' },
            },
          ],
        },
        {
          title: 'Data disks for vm-demo-01',
          fields: [
            {
              label: 'Data disks', value: 'Create and attach a new disk · Attach an existing disk', kind: 'info',
              exam: { text: 'Each data disk is a **separate managed disk resource** in the resource group, and one VM can have several. Disks are one of the **resources required for a VM**.', link: `${CMP}#resources-required-for-vms`, linkText: 'Resources required for VMs' },
            },
          ],
        },
      ],
    },
    {
      name: 'Networking',
      intro: 'Define network connectivity for your virtual machine by configuring network interface card (NIC) settings.',
      sections: [
        {
          title: 'Network interface',
          fields: [
            {
              label: 'Virtual network', value: '(new) vm-demo-01-vnet', kind: 'select', help: 'Create new',
              exam: { text: 'A VM **must** be connected to a **virtual network (VNet)**. The VNet gives it **private IP addresses**, isolation from other customers, and connectivity to other Azure resources and (via VPN/ExpressRoute) on-premises.', link: `${NET}#azure-virtual-network-vnet`, linkText: 'Virtual networks' },
            },
            {
              label: 'Subnet', value: '(new) default (10.0.0.0/24)', kind: 'select',
              exam: { text: 'A **subnet** is a slice of the VNet\'s address space. You use subnets to **segment** a network, e.g. web servers and databases in separate subnets with different NSG rules.', link: `${NET}#subnets`, linkText: 'Subnets' },
            },
            {
              label: 'Public IP', value: '(new) vm-demo-01-ip', kind: 'select', options: ['(new) vm-demo-01-ip', 'None'],
              exam: { text: '**Optional!** Choose **None** and the VM is reachable **only privately** (from the VNet, a peered VNet, VPN or ExpressRoute). A public IP is its **own resource**, and it costs money.', link: `${CMP}#resources-required-for-vms`, linkText: 'Resources required for VMs' },
            },
            {
              label: 'NIC network security group', value: 'Basic', kind: 'radio', options: ['None', 'Basic', 'Advanced'],
              exam: { text: 'A **network security group (NSG)** is a set of **allow/deny rules** (by IP, port and protocol) that **filters network traffic**. This is the **network** layer of defense-in-depth. An NSG can be attached to a NIC or a subnet.', link: `${NET}#vnet-capabilities`, linkText: 'VNet capabilities' },
            },
            { label: 'Public inbound ports', value: 'None', kind: 'radio', options: ['None', 'Allow selected ports'] },
            {
              label: 'Delete public IP and NIC when VM is deleted', value: '', kind: 'check', checked: true,
              exam: { text: 'Same idea as "Delete with VM" on the disk. Note that **the VNet and NSG are never deleted with the VM**. Only deleting the **resource group** removes everything.' },
            },
            {
              label: 'Load balancing options', value: 'None', kind: 'radio', options: ['None', 'Azure load balancer', 'Application gateway'],
              exam: { text: 'Put several VMs (e.g. one per **availability zone**) **behind a load balancer** to get **high availability**: if one VM or zone fails, traffic goes to the others.', link: `${C}#availability-zones`, linkText: 'Zone diagram' },
            },
          ],
        },
      ],
    },
    {
      name: 'Management',
      intro: 'Configure monitoring and management options for your VM.',
      sections: [
        {
          title: 'Microsoft Defender for Cloud',
          fields: [
            {
              label: 'Defender for Cloud', value: 'Your subscription is protected by Microsoft Defender for Cloud basic plan.', kind: 'info',
              exam: { text: '**Defender for Cloud** checks your security posture (**secure score** and recommendations, e.g. "close open management ports"). The paid Defender plans add threat protection for VMs.', link: `${ID}#microsoft-defender-for-cloud`, linkText: 'Defender for Cloud' },
            },
          ],
        },
        {
          title: 'Identity',
          fields: [
            {
              label: 'Enable system assigned managed identity', value: '', kind: 'check', checked: false,
              exam: { text: 'Gives the VM **its own identity in Microsoft Entra ID**, so code on the VM can reach e.g. Key Vault or Storage **without storing passwords**. Access is then granted with **RBAC**.', link: `${ID}#azure-role-based-access-control-rbac`, linkText: 'RBAC' },
            },
          ],
        },
        {
          title: 'Auto-shutdown',
          fields: [
            {
              label: 'Enable auto-shutdown', value: '', kind: 'check', checked: true, help: 'Shutdown time 19:00 · Time zone (UTC+01:00) Amsterdam',
              exam: { text: 'A **cost optimization**: a VM that is **stopped (deallocated)** doesn\'t pay for **compute**. Its **disks are still billed**, though. (Shutting down from *inside* the OS doesn\'t deallocate it, so you keep paying for compute.)', link: `${COST}#cost-optimization-options`, linkText: 'Cost optimization' },
            },
          ],
        },
        {
          title: 'Backup',
          fields: [
            {
              label: 'Enable backup', value: '', kind: 'check', checked: false,
              exam: { text: '**Azure Backup** keeps restore points of the VM. Backups (ideally to another region) are part of **disaster recovery**.', link: `${CC}/benefits#fault-tolerance-vs-high-availability-vs-disaster-recovery`, linkText: 'FT vs HA vs DR' },
            },
          ],
        },
        {
          title: 'Guest OS updates',
          fields: [
            {
              label: 'Patch orchestration options', value: 'Azure-orchestrated', kind: 'select', options: ['Azure-orchestrated', 'Automatic by OS', 'Manual updates', 'Image default'],
              exam: { text: 'Azure can **help** automate OS patching, but in IaaS the OS is still **your responsibility**. You choose how it\'s patched.', link: `${CC}/service-types#infrastructure-as-a-service-iaas`, linkText: 'IaaS responsibility' },
            },
          ],
        },
      ],
    },
    {
      name: 'Monitoring',
      sections: [
        {
          title: 'Alerts',
          fields: [
            {
              label: 'Enable recommended alert rules', value: '', kind: 'check', checked: true, help: 'e.g. Percentage CPU > 80%, Available memory < 1 GB → email',
              exam: { text: 'These are **Azure Monitor metric alerts**. When a threshold is crossed, an **action group** sends an email, SMS or webhook.', link: `${MON}#alerts-and-action-groups`, linkText: 'Alerts' },
            },
          ],
        },
        {
          title: 'Diagnostics',
          fields: [
            {
              label: 'Boot diagnostics', value: 'Enable with managed storage account (recommended)', kind: 'radio', options: ['Enable with managed storage account (recommended)', 'Enable with custom storage account', 'Disable'],
              exam: { text: 'Captures **screenshots and serial-console logs** while the VM boots, so you can troubleshoot a VM that won\'t start. **Metrics** (CPU, disk, network) flow into **Azure Monitor** automatically.', link: `${MON}#metrics-and-logs`, linkText: 'Metrics and logs' },
            },
          ],
        },
      ],
    },
    {
      name: 'Advanced',
      sections: [
        {
          title: 'Extensions',
          fields: [
            { label: 'Extensions', value: 'Select an extension to install (e.g. monitoring agent, antimalware)', kind: 'info' },
            { label: 'Custom data', value: '#cloud-config: script that runs on first boot', kind: 'text' },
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
              exam: { text: '**Tags** are **name:value metadata** used to organize resources and to **group costs** in Cost Management (max **50** per resource). Note: **tags on the resource group are NOT inherited** by the VM. Tag the resources themselves, or enforce it with Azure Policy.', link: `${COST}#tags-are-not-inherited`, linkText: 'Tags' },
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
            { label: 'Price', value: '1 × Standard_B2s, shown as a cost per hour (plus disk, public IP and bandwidth costs)', kind: 'info',
              exam: { text: 'You see an **estimate** before creating. Use the **pricing calculator** to estimate a whole solution, and **Cost Management** to track actual spend afterwards.', link: `${COST}#which-cost-tool`, linkText: 'Which cost tool?' } },
            {
              label: 'Download a template for automation', value: 'link at the bottom of the page', kind: 'info',
              exam: { text: 'Behind the scenes, the portal sends a **JSON ARM template** to **Azure Resource Manager**, the same service the CLI and PowerShell talk to. Download it and you can redeploy the exact same VM repeatedly: that\'s **infrastructure as code**.', link: `${TOOLS}#azure-resource-manager-arm`, linkText: 'ARM & IaC' },
            },
          ],
        },
      ],
    },
  ],
  resources: [
    { icon: '🖥️', name: 'vm-demo-01', type: 'Virtual machine', note: 'The compute: vCPUs and RAM (the size/SKU).', goesWithMain: true, main: true },
    { icon: '💿', name: 'vm-demo-01_OsDisk_1', type: 'Disk', note: 'Managed disk holding the OS (LRS). Billed even when the VM is stopped.', goesWithMain: true },
    { icon: '🔌', name: 'vm-demo-01-nic', type: 'Network interface', note: 'Connects the VM to the subnet and gives it a private IP.', goesWithMain: true },
    { icon: '🌍', name: 'vm-demo-01-ip', type: 'Public IP address', note: 'Optional. Makes the VM reachable from the internet. Costs money.', goesWithMain: true },
    { icon: '🛡️', name: 'vm-demo-01-nsg', type: 'Network security group', note: 'Allow/deny rules that filter traffic. Free.', goesWithMain: false },
    { icon: '🕸️', name: 'vm-demo-01-vnet', type: 'Virtual network', note: 'Private network with the "default" subnet. Free.', goesWithMain: false },
  ],
  deleteMainLabel: 'Delete the VM only',
  afterDeleteMain: `The VM, its OS disk, NIC and public IP are gone (because the "delete with VM" boxes were ticked). The **NSG and VNet are still there**. They're free, so that's harmless. But an **unticked** disk or public IP would have stayed behind and **kept costing money**.`,
  afterDeleteRg: `Everything is gone. This is why resources with a **common lifecycle** go in **one resource group**: one delete, nothing orphaned, nothing forgotten on your bill.`,
}

export default demo

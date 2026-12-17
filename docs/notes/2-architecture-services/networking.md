---
title: Networking
order: 3
outline: deep
---

# Azure networking

> **Skills outline:** *Describe Azure compute and networking services* (Domain 2, Describe Azure architecture and services, 35–40%)
> - Describe virtual networking, including the purpose of Azure virtual networks, Azure virtual subnets, peering, Azure DNS, Azure VPN Gateway, and Azure ExpressRoute
> - Define public and private endpoints

## Azure Virtual Network (VNet)

An **Azure virtual network (VNet)** lets Azure resources (VMs, web apps, databases, …) communicate **with each other, with users on the internet, and with your on-premises computers**. Think of it as **an extension of your on-premises network** in Azure.

A VNet is **scoped to one region** and **one subscription**. You define its private **IP address space** (for example `10.0.0.0/16`). That range exists only inside the VNet and **isn't routable on the internet**.

- A VNet is a **logical representation of your network** in Azure, and it contains **one or more subnets**.
- It provides **logical isolation** in Azure, **dedicated to your subscription**: other customers can't see or reach it.
- What you use it for:
  - Create a **dedicated private, cloud-only network** (no on-prem connection at all).
  - **Securely extend your datacenter** to Azure (site-to-site VPN or ExpressRoute).
  - Enable **hybrid cloud** scenarios.

### VNet capabilities

Microsoft Learn lists **seven** key capabilities:

| Capability | How it's done |
|---|---|
| **Isolation and segmentation** | Create **multiple isolated VNets**; split each into **subnets**. Name resolution via Azure-provided DNS or your own internal/external DNS server |
| **Internet communications** | Assign a **public IP address** to a resource or put it behind a **public load balancer** for inbound traffic |
| **Communicate between Azure resources** | Put resources in a VNet, or use **service endpoints** to reach services such as Azure SQL Database and storage accounts |
| **Communicate with on-premises resources** | **Point-to-site VPN**, **site-to-site VPN**, or **Azure ExpressRoute** |
| **Route network traffic** | Azure routes between subnets, connected VNets, on-prem and the internet **by default**. Override with **route tables / user-defined routes (UDR)** and **BGP** |
| **Filter network traffic** | **Network security groups (NSGs)** (allow/deny rules by source/destination IP, port, protocol) and **network virtual appliances (NVAs)** (for example a firewall VM) |
| **Connect virtual networks** | **Virtual network peering** |

::: info Keywords
"filter inbound/outbound traffic by IP, port and protocol" → **network security group (NSG)**.
"specialized VM acting as a firewall / WAN optimizer" → **network virtual appliance (NVA)**.
"override Azure's default routing between subnets" → **route table / user-defined routes**.
:::

## Subnets

A **subnet** is a **range of IP addresses inside a VNet**. You divide the VNet's address space into subnets to **segment** workloads (for example a *web* tier and a *database* tier) and apply **NSGs** and **route tables** per subnet.

- Every VM's NIC sits in a subnet and gets a **private IP** from it.
- Some services need a **dedicated subnet**. A VPN gateway, for example, lives in a subnet named **`GatewaySubnet`**.
- Azure reserves **5 IP addresses** in every subnet.
- ‼️ By default, resources in **different subnets of the same VNet can talk to each other**. Use NSGs to restrict that.
- Subnets let you deploy resources into a **specific segment** (network segmentation), and they can affect **outbound access and routing** between resources (through route tables and NSGs per subnet).

::: tip Remember: who can talk by default?
**Same VNet, different subnet** → ✅ yes, by default. **Different VNets** → ❌ no, not until you add **peering** (or a VPN).
:::

## Virtual network peering

‼️ **Resources in different VNets can't communicate by default.** **VNet peering** closes that gap: it connects two VNets **directly**, so their resources can talk as if they were on **one network**.

- Traffic is **private** and travels on the **Microsoft backbone network**. It **never enters the public internet**.
- **Regional peering**: VNets in the **same region**. **Global VNet peering**: VNets in **different regions**.
- It works **across subscriptions** (and even across Microsoft Entra tenants).
- **No gateway is needed**, and you get low latency and high bandwidth.
- Address spaces of the peered VNets **must not overlap**.
- **Peering is NOT transitive**: if **A ↔ B** and **B ↔ C** are peered, **A can't reach C** through B. Peer A ↔ C directly, or use a hub (for example an NVA/Azure Firewall with user-defined routes, or Azure Virtual WAN).

::: danger EXAM TRAP: peering is not transitive
"VNet1 is peered with VNet2, and VNet2 is peered with VNet3. VMs in VNet1 can communicate with VMs in VNet3." → **No** (not without extra configuration such as a direct peering or a routed hub).
:::

::: danger EXAM TRAP: peering is not "over the internet" and is not encrypted VPN
Peering uses the **Microsoft backbone**, not the internet, and needs **no VPN gateway**. VNet-to-VNet **VPN** is a *different* option that uses gateways and **IPsec over the internet**.
:::

## Azure VPN Gateway

A **virtual private network (VPN)** uses an **encrypted tunnel within another network**, usually connecting trusted private networks over the **untrusted public internet**.

A **VPN gateway** is a type of **virtual network gateway**. It's deployed in a **dedicated subnet** (`GatewaySubnet`) of the VNet and supports three kinds of connection:

| Connection | Connects | Example |
|---|---|---|
| **Site-to-site (S2S)** | An **on-premises datacenter/office** (its VPN device) ↔ the Azure VNet | Branch office to Azure |
| **Point-to-site (P2S)** | **An individual device** ↔ the Azure VNet. **The client computer initiates** the encrypted connection | A developer's laptop working from home |
| **VNet-to-VNet** (Learn calls it *network-to-network*) | An Azure VNet ↔ another Azure VNet, through gateways | Connecting VNets with IPsec encryption |

Key facts:

- ‼️ A VPN gateway is a **core component of hybrid cloud**: the classic, affordable way to connect on-premises to Azure.
- **All traffic is encrypted** inside a private tunnel (IPsec/IKE) **as it crosses the internet**. So site-to-site VPN traffic **does traverse the internet**, encrypted.
- You can deploy **only one VPN gateway per virtual network**, but **one gateway can connect to multiple locations** (other VNets or on-premises sites).
- In Azure, the authentication method is a **pre-shared key**, whatever the VPN type.

### Policy-based vs route-based

| | **Policy-based** | **Route-based** |
|---|---|---|
| How it picks traffic to encrypt | **Statically** specifies the IP addresses of packets for each tunnel | IPsec tunnels are modeled as **network interfaces / virtual tunnel interfaces**. **IP routing** (static routes or BGP) chooses the tunnel |
| Resilience | Less flexible | **Preferred** for on-premises devices. More resilient to topology changes (for example new subnets) |
| **Required for** | (n/a) | **VNet-to-VNet**, **point-to-site**, **multisite** connections, and **coexistence with an ExpressRoute gateway** |

### VPN Gateway high availability

| Option | How it works |
|---|---|
| **Active/standby** (the default) | Every VPN gateway is actually **two instances**. If the active one fails, the standby takes over automatically. Connections drop briefly: **a few seconds** for planned maintenance, **within 90 seconds** for unplanned disruption |
| **Active/active** | Uses **BGP**. **Each instance gets its own public IP**, with separate tunnels from on-premises to each |
| **ExpressRoute failover** | Use a VPN gateway over the internet as a **backup path for ExpressRoute** |
| **Zone-redundant gateways** | In AZ-enabled regions, deploy VPN/ExpressRoute gateways **across availability zones**. Needs zone-redundant gateway SKUs and **Standard** public IPs |

## Azure ExpressRoute

**ExpressRoute** extends your on-premises network into the Microsoft cloud over a **private connection** set up **with the help of a connectivity provider**. The connection is called an **ExpressRoute circuit**.

- **It does NOT go over the public internet.** This gives **more reliability, faster speeds, consistent (lower) latencies and higher security** than typical internet connections.
- It reaches **Microsoft cloud services**: **Azure** (VMs, Storage, Cosmos DB, …) **and Microsoft 365 and Dynamics 365**.
- **Dynamic routing** with **BGP**.
- **Built-in redundancy** in every peering location (redundant devices from each provider).
- ExpressRoute **isn't encrypted by default**. Its security comes from being private; you can add IPsec or MACsec on top.
- Even with ExpressRoute, **DNS queries, certificate revocation list checks and Azure CDN requests still go over the public internet**.

### ExpressRoute connectivity models

| Model | Description |
|---|---|
| **CloudExchange colocation** | Your equipment is in a **colocation facility** with a cloud exchange. Order a **virtual cross-connection** to the Microsoft cloud |
| **Point-to-point Ethernet connection** | A dedicated **point-to-point Ethernet link** from your facility to the Microsoft cloud |
| **Any-to-any (IPVPN) connection** | Integrate your **WAN (an MPLS/IPVPN provider network)** with the Microsoft cloud, so Azure appears like another branch office |
| **ExpressRoute Direct** | Connect **directly into Microsoft's global network** at a peering location, **without a provider in the middle**, with very high bandwidth (for example dual **10 Gbps or 100 Gbps** ports) and physical isolation |

### ExpressRoute Global Reach

**Global Reach** connects **your own on-premises sites to each other** through their ExpressRoute circuits **over the Microsoft network** (for example, an office in Asia and a datacenter in Europe), **without using the public internet**.

::: info Keywords
"**does not traverse the public internet**", "**private dedicated connection** through a **connectivity provider**", "predictable latency", "also connect to **Microsoft 365**" → **ExpressRoute**.
"connect **on-prem sites to each other** via Microsoft's backbone" → **ExpressRoute Global Reach**.
:::

## Azure DNS

**Azure DNS** is a **hosting service for DNS domains** that provides name resolution on Microsoft Azure infrastructure. You manage DNS records with the **same credentials, APIs, tools and billing** as your other Azure services.

Benefits:

| Benefit | Detail |
|---|---|
| **Reliability and performance** | Hosted on Azure's global network of name servers using **anycast**, so the **closest** DNS server answers each query |
| **Security** | Built on **Azure Resource Manager**: **Azure RBAC**, **activity logs** and **resource locks** protect zones and records |
| **Ease of use** | Manage records for Azure services **and external resources**. Portal, PowerShell, CLI, REST API, SDKs |
| **Customizable virtual networks** | **Private DNS zones**: use your **own custom domain names inside private VNets** instead of Azure-provided names |
| **Alias records** | An alias record set points to an **Azure resource** (a **public IP**, a **Traffic Manager profile**, an **Azure CDN endpoint**). If the resource's IP changes, the record **updates automatically** |

### Internal vs external DNS

‼️ Azure DNS can provide **both external and internal DNS**:

| | **External DNS** (public DNS zone) | **Internal DNS** (private DNS zone) |
|---|---|---|
| Who can resolve the names? | **Anyone on the internet** | **Only resources inside the VNets you link** to the zone |
| Example | `www.contoso.com` → `20.50.1.10` (the public IP of your website) | `db01.corp.contoso.com` → `10.0.2.4` (a private IP inside your VNet) |
| Used for | Websites, public APIs, email (MX records) | Servers and databases that must find each other by **name** inside Azure, without exposing anything to the internet |

<div class="sb-diagram">
  <div class="cap">🌍 External DNS: public zone <code>contoso.com</code></div>
  <div class="flow"><div class="node">💻 Anyone on the internet</div><div class="arrow internet">"www.contoso.com?" → 20.50.1.10</div><div class="node">🌐 Website (public IP)</div></div>
  <div class="cap">🔒 Internal DNS: private zone <code>corp.contoso.com</code>, linked to VNet-Prod</div>
  <div class="flow"><div class="node ok">🖥️ VM in VNet-Prod</div><div class="arrow private">"db01.corp.contoso.com?" → 10.0.2.4</div><div class="node ok">🗄️ Database VM (private IP)</div></div>
  <div class="flow"><div class="node bad">💻 Internet user</div><div class="arrow blocked">"db01.corp.contoso.com?"</div><div class="node bad">❌ Name doesn't exist publicly</div></div>
</div>

::: danger EXAM TRAP: you can't BUY a domain in Azure DNS
**Azure DNS hosts domains. It isn't a registrar.** Buy the domain from **App Service domains** or a **third-party registrar**, then delegate it to Azure DNS to manage the records.
:::

## Public and private endpoints

Three ways a VM in your VNet (or your office) can reach the same PaaS service, here a storage account:

<div class="sb-diagram">
  <div class="cap">1️⃣ Public endpoint: the default</div>
  <div class="flow"><div class="node">💻 Anyone on the internet<small>(+ your VM)</small></div><div class="arrow internet">over the public internet</div><div class="node">🗄️ mystorage.blob.core.windows.net<small>public IP 20.x.x.x</small></div></div>
  <div class="cap">2️⃣ Service endpoint: still the public address, but locked to your subnet</div>
  <div class="flow"><div class="node ok">🖥️ VM in subnet-app</div><div class="arrow backbone">Azure backbone, to the service's PUBLIC IP</div><div class="node">🗄️ Storage service<small>firewall: "allow subnet-app only"</small></div></div>
  <div class="flow"><div class="node bad">🏢 On-prem via VPN/ER</div><div class="arrow blocked">can't use a service endpoint</div><div class="node bad">🗄️ Storage service</div></div>
  <div class="cap">3️⃣ Private endpoint: the resource gets a private IP inside your VNet</div>
  <div class="flow"><div class="node ok">🖥️ VM in VNet<small>or 🏢 on-prem via VPN/ER</small></div><div class="arrow private">private IP, never public</div><div class="node ok">🔌 Private endpoint<small>10.0.2.5 in your subnet</small></div><div class="arrow private">Private Link</div><div class="node ok">🗄️ mystorage (this ONE account)<small>public access disabled</small></div></div>
</div>

| | **Public endpoint** | **Private endpoint** |
|---|---|---|
| IP address | A **public IP address** | A **private IP address from your VNet's address space** |
| Reachable from | **Anywhere on the internet** (subject to firewalls/keys) | **Inside the VNet** and connected networks (peered VNets, on-prem over VPN/ExpressRoute) |
| What it is | The service's default internet-facing address (for example `https://<account>.blob.core.windows.net`) | A **network interface** in your subnet, powered by **Azure Private Link**, that connects privately to **one specific instance** of a PaaS service (a storage account, a SQL server, …) |

**Private endpoint vs service endpoint.** These two are easy to confuse:

| | **Service endpoint** | **Private endpoint (Private Link)** |
|---|---|---|
| Does the PaaS service get an IP **in your VNet**? | **No**: the service **keeps its public IP** | **Yes**: a **private IP** in your subnet |
| How it secures access | Extends your **VNet identity** to the service over the **Azure backbone**. The service firewall can then allow "only this subnet" | Traffic goes to a private IP. You can **disable public access** entirely |
| Reachable from on-premises (via VPN/ExpressRoute)? | **No** (generally) | **Yes** |
| Granularity | The whole service type in the region (for example *Microsoft.Storage*) | **A specific resource** (one storage account) |
| Cost | Free | Billed per hour plus data processed |

::: info Two one-liners you'll often read
- *"Service endpoint: accessible via the public internet"*: the service **keeps its public endpoint**. The service endpoint only makes your **subnet's** traffic travel over the Azure backbone and lets the service's firewall say "allow this subnet". It works **per service** (e.g. Storage in that region) rather than per individual resource: that's the *"lock down access to all instances of a PaaS service to a VNet"* idea.
- *"Private endpoint: access from on-premises without a public endpoint, to a specific instance"*: correct. One specific resource gets a **private IP** in your VNet, reachable from on-prem over VPN/ExpressRoute, and public access can be switched off.
:::

::: danger EXAM TRAP: private endpoint ≠ service endpoint
"A storage account must get an IP address **from the VNet** and be reachable from **on-premises over ExpressRoute** without public internet exposure" → **private endpoint**.
A **service endpoint** doesn't give the service a private IP. The traffic is optimized and locked to your subnet, but it still targets the **public** endpoint address.
:::

## Comparison: VPN Gateway vs ExpressRoute vs peering

VPN Gateway and ExpressRoute are the two **hybrid-cloud connectivity** options (on-prem ↔ Azure). Peering connects **Azure to Azure**:

<div class="sb-diagram">
  <div class="cap">🔒 VPN Gateway (site-to-site): encrypted, over the internet</div>
  <div class="flow"><div class="node">🏢 On-premises datacenter<small>VPN device</small></div><div class="arrow internet both">IPsec tunnel across the PUBLIC internet</div><div class="node">🚪 VPN gateway<small>in GatewaySubnet</small></div><div class="node">🕸️ VNet-Hub</div></div>
  <div class="cap">💻 VPN Gateway (point-to-site): one device</div>
  <div class="flow"><div class="node">💻 Laptop at home</div><div class="arrow internet both">encrypted, over the internet</div><div class="node">🕸️ VNet-Hub</div></div>
  <div class="cap">🛣️ ExpressRoute: private line via a connectivity provider</div>
  <div class="flow"><div class="node">🏢 On-premises datacenter</div><div class="arrow private both">connectivity provider · NOT the internet</div><div class="node">🔀 Microsoft edge</div><div class="node">🕸️ VNet-Hub<small>+ Microsoft 365</small></div></div>
  <div class="cap">🔗 VNet peering: Azure ↔ Azure over the Microsoft backbone (NOT transitive)</div>
  <div class="flow"><div class="node">🕸️ VNet A</div><div class="arrow backbone both">peering</div><div class="node">🕸️ VNet B</div><div class="arrow backbone both">peering</div><div class="node">🕸️ VNet C</div></div>
  <div class="note">❌ A can't reach C through B. Peer A ↔ C directly if they must talk.</div>
</div>

| | **VNet peering** | **VPN Gateway** | **ExpressRoute** |
|---|---|---|---|
| Connects | **VNet ↔ VNet** | **On-prem ↔ VNet** (S2S), **device ↔ VNet** (P2S), **VNet ↔ VNet** | **On-prem ↔ Microsoft cloud** (Azure, Microsoft 365) |
| Path | **Microsoft backbone** | **Public internet** (encrypted tunnel) | **Private connection via a connectivity provider**, **not** the internet |
| Encrypted by default? | No (private backbone) | **Yes (IPsec/IKE)** | **No** (private link; optional MACsec/IPsec) |
| Gateway needed? | **No** | **Yes** (VPN gateway in `GatewaySubnet`; one per VNet) | **Yes** (ExpressRoute gateway) |
| Bandwidth / latency | High / low | Limited by internet and gateway SKU; variable latency | Highest; **consistent, predictable** latency |
| Setup / cost | Easy, low | Moderate, lower cost | Needs a provider contract; **most expensive** |
| Transitive? | **No** | Can route between connected sites (route-based + BGP) | Global Reach links on-prem sites |
| Typical keyword | "connect two VNets **without a gateway**", "global peering" | "**encrypted** over the **internet**", "**remote workers**/laptops" (P2S), "branch office" (S2S) | "**does not traverse the internet**", "**dedicated**", "**consistent latency**", "Microsoft 365" |

::: tip Remember
- **Peering** = **P**rivate backbone, **P**lain VNet↔VNet, **not** transitive.
- **VPN** = **V**ia the internet, encrypted.
- **ExpressRoute** = **E**xclusive private line through a provider.
:::

## Network security

Network security in Azure follows **defense in depth**: a **layered approach** that doesn't rely on **one** method to protect your environment. If one layer is breached, the next one still stands (see [defense-in-depth](./identity-security#defense-in-depth)). For the network, the layers look like this:

<div class="sb-diagram">
  <div class="flow"><div class="node bad">🌍 Internet<small>incl. attackers</small></div><div class="arrow internet">①</div><div class="node">🛡️ Azure DDoS Protection<small>absorbs floods (L3/L4)</small></div><div class="arrow">②</div><div class="node">🔥 Azure Firewall<small>central, in the hub VNet</small></div><div class="arrow">③</div><div class="node">🚦 NSG<small>on subnet / NIC</small></div><div class="arrow private">④</div><div class="node ok">🖥️ VM</div></div>
</div>

### Network security groups (NSG)

An **NSG** contains **security rules** that **allow or deny inbound** traffic to, or **outbound** traffic from, several types of Azure resources.

- For each rule you specify the **source**, the **destination**, the **port** and the **protocol** (TCP/UDP/any), plus **allow or deny** and a **priority** (a lower number wins and is processed first).
- An NSG can be applied to a **subnet** or to a **network interface (NIC)**.
- Every NSG has **default rules**: traffic **inside the VNet is allowed**, **inbound from the internet is denied**, and **outbound to the internet is allowed**. Your own rules override them by priority.
- NSGs are **free**, and they're **stateful** too (see below).

### Azure Firewall

**Azure Firewall** is a **managed, cloud-based network security service** that protects your virtual network resources. It's a **fully stateful firewall as a service** with **built-in high availability** and **unrestricted cloud scalability**.

- Usually deployed **once, centrally**, in a **hub VNet**, protecting many VNets and subnets.
- It can filter on **FQDNs** (domain names, e.g. "allow `*.windowsupdate.com`"), use **threat intelligence** to block known-malicious IPs and domains, and translate addresses (NAT).
- It's a **paid** service (per hour plus data processed).

::: info What does "stateful" mean?
A **stateful** firewall **remembers connections**. When your VM opens a connection *out* to a website, the firewall records it, so the website's **reply is automatically let back in**. You don't need a separate inbound rule for the answer. A **stateless** filter judges every packet on its own and needs rules for both directions, which is clumsy and error-prone. Both **Azure Firewall and NSGs are stateful**. Azure Firewall adds central management, domain-name (FQDN) filtering and threat intelligence.
:::

| | **NSG** | **Azure Firewall** |
|---|---|---|
| What | Allow/deny rules (IP, port, protocol) | Managed, stateful **firewall service** |
| Where | Attached to a **subnet or NIC** (many small rule sets) | **Central**, in its own subnet, usually in a hub VNet |
| Filters on | IP addresses, ports, protocols (layers 3–4) | The same **plus FQDNs/URLs**, **threat intelligence** and application rules |
| Cost | **Free** | **Paid** |
| Keyword | "allow RDP only from the office IP to this subnet" | "**central**", "**FQDN filtering**", "**threat intelligence**", "firewall as a service" |

### Azure DDoS Protection

DDoS protection is covered on the [benefits page](../1-cloud-concepts/benefits#azure-ddos-protection), including the tiers. Your 2.2 notes repeat the 1.2 wording **"Standard tier"**, so the same correction applies: it's now called **DDoS Network Protection** (plus a per-IP tier, **DDoS IP Protection**). The paid tiers add **logging, alerting and telemetry** that the **free, default** infrastructure protection doesn't include.

::: danger EXAM TRAP: NSG vs Azure Firewall vs DDoS
- "Filter traffic to a **subnet** by port and IP, at no cost" → **NSG**
- "**Centrally** control outbound traffic for many VNets, allow only certain **domain names**" → **Azure Firewall**
- "Protect public IPs against **volumetric floods** with telemetry and rapid response" → **DDoS Network Protection**
:::

## Quick self-check

1. VNet A is peered with B, and B with C. Can A reach C? → *No. Peering isn't transitive.*
2. 50 remote developers need encrypted access from their laptops to a VNet. → *VPN Gateway, point-to-site*
3. Connect a datacenter to Azure **without traversing the public internet**. → *ExpressRoute*
4. How many VPN gateways can one VNet have? → *One (it can connect to many sites)*
5. Which VPN type is required for point-to-site connections? → *Route-based*
6. Your company bought `contoso.com` from a registrar and wants to manage its records in Azure. → *Azure DNS (hosting only; you can't buy domains there)*
7. A storage account must be reachable via a private IP in your VNet. → *Private endpoint (Azure Private Link)*
8. Can VMs in two different subnets of the same VNet talk by default? And in two different VNets? → *Yes; No (needs peering)*
9. Names must resolve only inside your VNets, never on the internet. → *An Azure DNS **private** zone*
10. Allow outbound traffic only to `*.windowsupdate.com`, centrally for all VNets. → *Azure Firewall (FQDN filtering)*

Want more? Head to the [Drill](/exam/drill?topic=networking).

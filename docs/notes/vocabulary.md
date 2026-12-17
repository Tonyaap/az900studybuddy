---
title: 📖 Exam vocabulary
order: 0.5
outline: deep
pageClass: sb-vocab
---

# 📖 Exam vocabulary: the hard words

The real exam gives you **no word list**. You can't use notes or Microsoft Learn during a Fundamentals exam, and AZ-900 isn't offered in Dutch. Many questions turn on **one jargon word**, so here they all are, in plain English, with Dutch and where you'll meet each one.

::: tip When you meet a word you don't know in the exam
1. **Read the scenario, not the word.** The stem usually *describes* the meaning ("deployed three times, no duplicates"). Match that description to the option.
2. **Eliminate** the options you do know are wrong.
3. **Never leave it blank.** There's no penalty for guessing.
:::

## Deploying and automating {#deploying}

| Word | Means | Dutch | You'll see it with |
|---|---|---|---|
| **Declarative** | Describe **what** you want (the end state); the tool works out how | beschrijvend ("wat") | **ARM templates, Bicep**, Terraform |
| **Imperative** | Give the **step-by-step commands** yourself | opdrachtgevend ("hoe") | **Azure CLI** and **PowerShell** scripts |
| **Idempotent** | Run it once or ten times: **same result, no duplicates** | herhaalbaar met hetzelfde resultaat | ARM templates: "deployed three times, still one of each" |
| **Ephemeral** | **Temporary**: deleted when you're done | tijdelijk, vluchtig | Cloud Shell **without a storage account**; ephemeral OS disks |
| **Persistent** | **Stays** after the session ends | blijvend | Cloud Shell **with** an Azure Files share |
| **Provisioning** | **Setting up** resources so they're ready to use | inrichten, aanmaken | "provision 10 VMs in minutes" → agility |
| **Deallocate** | Stop a VM **and release its hardware**: no compute charges, but you still pay for its disks | vrijgeven | VM cost questions |
| **Configuration drift** | An environment slowly **stops matching** how it was meant to be set up | afwijking van de bedoelde configuratie | Infrastructure as code prevents it |
| **Orchestration** | **Coordinating** many steps or containers automatically | coördineren, aansturen | AKS orchestrates containers; Logic Apps orchestrate workflows |
| **Lift and shift** | Move an app to the cloud **as it is**, without redesigning it | één-op-één verhuizen | Migrating to VMs, Entra Domain Services for legacy apps |

## Cloud benefits {#benefits}

| Word | Means | Dutch | You'll see it with |
|---|---|---|---|
| **Scalability** | Able to handle **more load** by adding resources | schaalbaarheid | Scale **up** = bigger VM; scale **out** = more VMs |
| **Elasticity** | Scale out **and back in automatically** as demand changes | elasticiteit, meebewegen | "automatically adjusts to demand" |
| **Agility** | Get resources **fast**: minutes instead of weeks | wendbaarheid | "provisioned in minutes" |
| **High availability** | Keep running with **as little downtime as possible** | hoge beschikbaarheid | SLA percentages, availability zones |
| **Fault tolerance** | Keep running **even when a component fails** | fouttolerantie | Redundant components that take over |
| **Disaster recovery** | **Recover after a big failure**, such as a whole region going down | herstel na een ramp | Backups, replicating to another region |
| **Reliability** | A system **recovers from failures** and keeps working | betrouwbaarheid | Cloud benefit; resilient design |
| **Predictability** | **Performance** and **cost** you can predict | voorspelbaarheid | Cloud benefit; autoscale, cost tools |
| **Redundancy** | **Extra copies** so one failure doesn't stop you | redundantie, dubbel uitgevoerd | LRS / ZRS / GRS, availability zones |
| **Latency** | **Delay** before data arrives (milliseconds) | vertraging | "choose a region close to your users"; ExpressRoute = consistent latency |
| **Throughput / bandwidth** | **Amount of data** per second | doorvoer / bandbreedte | Networking, data transfer |

## Money {#money}

| Word | Means | Dutch | You'll see it with |
|---|---|---|---|
| **CapEx** (capital expenditure) | Paying **up front** for your own hardware and datacenter | investeringsuitgaven | On-premises |
| **OpEx** (operational expenditure) | Paying for services **as you use them** | operationele kosten | The cloud |
| **Consumption-based** | You pay **only for what you use** | op basis van verbruik | Pay-as-you-go |
| **Ingress / egress** | Data going **into** / **out of** Azure | inkomend / uitgaand dataverkeer | Ingress is generally **free**; egress is **charged** |
| **Commitment** | Promising to use or spend something for **1 or 3 years** in return for a discount | toezegging, verplichting | Reservations, savings plan |

## Storage and networking {#storage-networking}

| Word | Means | Dutch | You'll see it with |
|---|---|---|---|
| **Synchronous** | Copied **at the same moment** | gelijktijdig | LRS / ZRS: copies within the primary region |
| **Asynchronous** | Copied **a little later** | met vertraging | GRS / GZRS: the copy to the secondary region |
| **Failover** | **Switching to the backup** copy or region | overschakelen naar de reserve | Geo-redundant storage, region pairs |
| **Tier** | A **price and speed level** | niveau, laag | Hot, cool, cold and archive storage |
| **Rehydrate** | Bring a blob back **out of the archive tier** so you can read it (can take hours) | terughalen uit het archief | Archive tier |
| **On-premises** (on-prem) | In **your own building or datacenter** | in het eigen datacenter | Hybrid cloud, ExpressRoute, Entra Connect |
| **Hybrid** | A **mix** of on-premises and cloud | gemengd | Hybrid cloud, hybrid identity |
| **Endpoint** | The **address** where a service can be reached | aansluitpunt, adres | Public vs private endpoints |
| **Peering** | **Directly connecting** two virtual networks | koppelen | VNet peering |
| **Transitive** | If A↔B and B↔C, then automatically A↔C | doorgaand | VNet peering is **not** transitive |
| **Pub/sub** (publish–subscribe) | Senders **publish** events; everyone who **subscribed** gets them | publiceren en abonneren | Event Grid |
| **Push / pull** | Push: the service **sends** it to you right away. Pull (polling): **you keep asking** "anything new?" | versturen / steeds opvragen | "push" → Event Grid |
| **Telemetry** | **Measurement data** sent automatically (metrics, logs) | meetgegevens | Azure Monitor, Event Hubs |

## Identity and security {#identity-security}

| Word | Means | Dutch | You'll see it with |
|---|---|---|---|
| **Authentication** (AuthN) | Proving **who you are** | identiteit vaststellen | Passwords, MFA, passwordless |
| **Authorization** (AuthZ) | Deciding **what you may do** | toestemming geven | RBAC |
| **Tenant** | Your organization's **own instance of Microsoft Entra ID** | de organisatie-omgeving in Entra ID | Users and groups live in the tenant |
| **Security principal** | **Who** gets access: a user, group, service principal or managed identity | de "wie" bij toegang | RBAC role assignments |
| **Least privilege** | Give **only the access needed**, nothing more | minimale rechten | RBAC, Zero Trust, JIT/JEA |
| **Granular / fine-grained** | **Very detailed** control | fijnmazig | "fine-grained access management" → RBAC |
| **Federation** | A **trust relationship** between identity systems, so one sign-in works in the other | vertrouwensrelatie | B2B, single sign-on |
| **Hybrid identity** | **One identity** across on-prem Active Directory and Entra ID | één account voor lokaal én cloud | Microsoft Entra Connect |
| **Security posture** | Your **overall security state** | beveiligingsniveau | Defender for Cloud, secure score |
| **Blast radius** | **How much damage** one breach can do | schade-omvang | Zero Trust "assume breach": segment to keep it small |
| **At rest / in transit** | Data **stored** / data **moving** | opgeslagen / onderweg | Encryption, Key Vault |
| **Secret** | A password, connection string or API key | geheim (wachtwoord, sleutel) | Azure Key Vault |

## Governance and monitoring {#governance-monitoring}

| Word | Means | Dutch | You'll see it with |
|---|---|---|---|
| **Governance** | **Rules and control** over how the cloud is used | regie, beheer en toezicht | Azure Policy, locks, tags, Purview |
| **Compliance / compliant** | **Following the rules** (your policies or the law) | naleving / voldoet aan de regels | Azure Policy, Purview, Service Trust Portal |
| **Scope** | The **level** where something is applied | bereik, niveau | Management group → subscription → resource group → resource |
| **Inheritance** | Lower levels **automatically get** what's set above them | overerving | RBAC, Policy and locks flow down |
| **Remediation** | **Fixing** resources that break the rules | herstellen, rechtzetten | Azure Policy remediation tasks |
| **Data estate** | **All** your organization's data, wherever it lives | het hele datalandschap | Microsoft Purview |
| **Classification** | **Labeling** data by type or sensitivity | classificeren | Purview: "scan and classify" |
| **Lineage** | **Where data came from** and how it moved or changed | herkomst | Purview: "end-to-end data lineage" |
| **Proactive / reactive** | **Before** a problem happens / **after** it happens | vooraf / achteraf | Application Insights smart detection (proactive) |
| **Advisory** | A **notice or recommendation**, not an outage | advies, melding | Service Health: health advisories |
| **Incident** | Something is **broken right now** | storing | Service Health: service issues |

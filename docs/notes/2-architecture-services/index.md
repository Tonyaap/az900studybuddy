---
title: "2 · Architecture & services (35–40%)"
order: 2
outline: deep
---

# Domain 2: Describe Azure architecture and services (35–40%)

> **Skills outline** (as of July 20, 2026): this is the **largest domain** on the exam. Expect roughly 14–24 of your 40–60 questions to come from here.

| Page | What it covers |
|---|---|
| [Core architectural components](./core-architecture) | Regions, region pairs, sovereign regions, availability zones, datacenters, resources, resource groups, subscriptions, management groups, and the hierarchy that ties them together |
| [Compute & app hosting](./compute) | VMs vs containers vs Functions, VM Scale Sets, availability sets (fault/update domains), Azure Virtual Desktop, what a VM needs, App Service, ACI / Container Apps / AKS |
| [Networking](./networking) | VNets, subnets, peering (not transitive!), VPN Gateway, ExpressRoute, Azure DNS, public vs private endpoints (vs service endpoints) |
| [Storage](./storage) | Blob/Files/Queue/Table/Disks, storage account types, Hot/Cool/Cold/Archive, LRS/ZRS/GRS/GZRS (+RA-), AzCopy vs Storage Explorer vs File Sync, Azure Migrate vs Data Box |
| [Identity, access & security](./identity-security) | Entra ID, Entra Domain Services, SSO/MFA/passwordless, External ID, Conditional Access, Azure RBAC, Zero Trust, defense-in-depth, Defender for Cloud |

## The ten numbers to know cold

| Fact | Value |
|---|---|
| Minimum availability zones in an AZ-enabled region | **3** |
| Region pair distance (where possible) | **≥ 300 miles** |
| Management group depth | **6 levels** (not counting the root or the subscription level) |
| Management groups per directory | **10,000** |
| Availability set fault domains / update domains | up to **3** / up to **20** (default **5**) |
| VM Scale Set instances | up to **1,000** |
| Storage account name | **3–24** chars, **lowercase letters and numbers** only, **globally unique** |
| Cool / Cold / Archive minimum days | **30 / 90 / 180** |
| Copies of data: LRS, ZRS / GRS, GZRS | **3 / 6** |
| Defense-in-depth layers | **7** (physical → identity & access → perimeter → network → compute → application → data) |

Want to drill the whole domain? Head to the [Drill](/exam/drill?domain=architecture-services).

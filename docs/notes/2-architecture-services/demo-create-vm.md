---
title: "🖥️ Demo: create a VM"
order: 2.5
outline: false
aside: false
---

# 🖥️ Demo: create a virtual machine

This page walks through the Azure portal's **"Create a virtual machine"** wizard. It's a good way to see how the exam concepts fit together, because almost every chapter 2 topic shows up as a **field in this one form**:

- region and availability zone
- availability sets and scale sets
- the size (SKU)
- disks and their redundancy
- the virtual network, subnet, public IP and NSG
- Spot pricing and Azure Hybrid Benefit
- tags, and the ARM template behind the scenes

**How to use it:**
1. Click through the tabs, as in the real portal.
2. Click any field marked **🎓** to see which exam concept it relates to, then follow the link to the notes.
3. On **Review + create**, click **Create**. You'll see the deployment and the **resources it creates**.
4. Then try the **delete experiment**: delete only the VM, or delete the whole resource group.

<ClientOnly>
  <PortalDemo demo="create-vm" />
</ClientOnly>

## What you should take away

| In the wizard you saw… | Exam concept |
|---|---|
| Subscription + resource group at the top | Every resource lives in **one resource group** in **one subscription** (the [hierarchy](./core-architecture#the-hierarchy)) |
| Region, availability zone | [Regions](./core-architecture#regions), [availability zones](./core-architecture#availability-zones) |
| *Availability options* dropdown | [Zones vs availability sets vs scale sets](./compute#scale-sets-vs-availability-sets-vs-availability-zones) |
| Image (OS) | You manage the OS, so it's **IaaS** |
| Size | The **SKU**: a bigger size means **scaling up** |
| Spot checkbox, Windows license checkbox | **Spot VMs** and **Azure Hybrid Benefit** ([pricing models](../1-cloud-concepts/cloud-computing#cloud-pricing-models)) |
| OS disk type (LRS) | Disks are Azure Storage, so they have [redundancy options](./storage#redundancy-options) |
| VNet, subnet, public IP, NSG | The [resources required for a VM](./compute#resources-required-for-vms). The public IP is **optional** |
| Created resources | **6 separate resources** for "one VM", all in one resource group with a **common lifecycle** |
| Delete experiment | Deleting the VM leaves the **VNet and NSG** behind. Deleting the **resource group** removes everything |

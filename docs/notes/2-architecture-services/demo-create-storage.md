---
title: "🗄️ Demo: create a storage account"
order: 4.5
outline: false
aside: false
---

# 🗄️ Demo: create a storage account

This is the Azure portal's **"Create a storage account"** wizard. Most of section 2.3 is a **field in this form**:

- the globally unique name
- Standard vs Premium
- the four redundancy options, plus the checkbox that turns them into **RA-** variants
- the default access tier, where Archive is **missing**
- public vs private endpoints
- encryption that's always on

**How to use it:**
1. Click through the tabs, as in the real portal.
2. Click any field marked **🎓** to see the exam concept, then follow the link to the notes.
3. On **Review + create**, click **Create** and try the **delete experiment**.

<ClientOnly>
  <PortalDemo demo="create-storage-account" />
</ClientOnly>

## What you should take away

| In the wizard you saw… | Exam concept |
|---|---|
| Name: lowercase + numbers, 3–24, unique across Azure | It becomes the **public URL** `https://<name>.blob.core.windows.net` ([naming](./storage#storage-account-names)) |
| *Preferred storage type* doesn't limit you | One GPv2 account holds **Blobs, Files, Queues and Tables** ([what lives in it](./storage#what-lives-in-a-storage-account)) |
| Performance: Standard / Premium | Premium = SSD, **no geo-redundancy** ([account types](./storage#storage-account-types)) |
| Redundancy: LRS, GRS, ZRS, GZRS | **4 options in the list** ([redundancy](./storage#redundancy-options)) |
| The "read access" checkbox | **+ RA-** = RA-GRS / RA-GZRS, so **6 options** in total ([RA- variants](./storage#the-read-access-variants-ra)) |
| Access tier: Hot / Cool / Cold | **Archive can't be the account default** ([tiers](./storage#storage-tiers)) |
| Public network access, private endpoint | [Public vs service vs private endpoints](./networking#public-and-private-endpoints) |
| Encryption type: MMK / CMK | Data is **always** encrypted at rest. You only choose **who manages the key** |
| Created resources | **One** resource. All data lives **inside** the account, so deleting it deletes all the data |

---
title: "🔐 Demo: Entra ID & Conditional Access"
order: 5.5
outline: [2, 2]
aside: false
---

# 🔐 Demo: Entra ID users, groups and Conditional Access

Three identity demos you can click through. They run in **Microsoft Entra ID** (the Entra admin center, or *Microsoft Entra ID* in the Azure portal).

::: info One big difference from the VM and storage demos
Users, groups and Conditional Access policies are **not Azure resources**. They live in your **Entra tenant**, not in a subscription or resource group, and have no region. That's why there's no "delete the resource group" experiment here.
:::

**How to use it:** click any field marked **🎓** for the exam concept, then click **Create** to see what happens next.

## 1. Create a user

<ClientOnly>
  <PortalDemo demo="entra-user" />
</ClientOnly>

## 2. Create a group

<ClientOnly>
  <PortalDemo demo="entra-group" />
</ClientOnly>

## 3. Create a Conditional Access policy

<ClientOnly>
  <PortalDemo demo="conditional-access" />
</ClientOnly>

## What you should take away

| In the demo you saw… | Exam concept |
|---|---|
| A user has a sign-in name `@yourtenant` | **Entra ID** = cloud identity (IAM), one **tenant** per organization ([Entra ID](./identity-security#microsoft-entra-id)) |
| User type **Member / Guest** | Guests = **B2B collaboration** ([external identities](./identity-security#external-identities)) |
| *Add role* in the user wizard | **Entra roles** (Global Admin…) ≠ **Azure RBAC roles** (Owner…) ([compare](./identity-security#azure-roles-vs-microsoft-entra-roles)) |
| A new user sees no Azure resources | **Authentication ≠ authorization**. Access comes from an **RBAC role assignment at a scope** ([RBAC](./identity-security#azure-role-based-access-control-rbac)) |
| Assign access to a **group** | Who + what + where, **inherited** down the scopes ([scopes](./identity-security#scopes-and-inheritance)) |
| CA policy: users, apps, location, device, risk | **Signals** → **decision** (block / grant + MFA) → **enforcement** ([Conditional Access](./identity-security#microsoft-entra-conditional-access)) |
| "Require MFA outside the office" | Conditional Access, needs **Entra ID P1** |

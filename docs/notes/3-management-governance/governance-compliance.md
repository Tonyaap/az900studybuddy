---
title: Governance & compliance
order: 2
outline: deep
---

# Governance and compliance: Purview, Policy, locks

> **Skills outline:** *Describe features and tools in Azure for governance and compliance* (Domain 3, Describe Azure management and governance, 30–35%)
> - Describe the purpose of Microsoft Purview
> - Describe the purpose of Azure Policy
> - Describe the purpose of resource locks

## Microsoft Purview

**Microsoft Purview** is a family of **data governance, risk and compliance** solutions that gives you a **single, unified view of your data**. It brings together insights about your **on-premises, multicloud and software-as-a-service (SaaS)** data.

It keeps you up to date on your data landscape through:
- **automated data discovery**
- **sensitive data classification**
- **end-to-end data lineage**

The AZ-900 module splits Purview into **two main solution areas**:

### Risk and compliance

- Built heavily on **Microsoft 365**: Teams, OneDrive, Exchange and other services provide the data it manages and monitors.
- Helps you **protect sensitive data across clouds, apps and devices**, **identify data risks**, and **manage regulatory compliance requirements**.
- Examples of solutions: Data Loss Prevention, Information Protection (sensitivity labels), Insider Risk Management, eDiscovery, Audit, **Compliance Manager**.

### Unified data governance

- Manages data that's **on-premises, multicloud and SaaS**: Azure storage, SQL and Hive databases, local data, and even other clouds such as **Amazon S3**.
- Helps you **create an up-to-date map of your entire data estate** with classification and end-to-end lineage, **find where sensitive data is stored**, let data consumers **find valuable data**, and **manage access** to data at scale.
- Key components: **Microsoft Purview Data Map** and **Microsoft Purview Unified Catalog** (the catalog where users discover data).

Courses often describe only the **data governance** half: **automated data discovery** through **scanning and classification** across the whole data estate. Don't forget the **risk and compliance** half (Microsoft 365 data, DLP, Compliance Manager).

::: info Keywords
"**unified data governance**", "**scanning** and **classification**", "**data estate**", "**discover** and **classify** data", "**data lineage**", "**map** of the entire data estate", "**sensitive data** across on-prem, multicloud and SaaS", "**data catalog**", "data governance" → **Microsoft Purview**
:::

::: danger EXAM TRAP: Purview governs DATA, Policy governs RESOURCES
- **Purview** cares about **data**: what it is, where it lives, how sensitive it is, where it came from.
- **Azure Policy** cares about **Azure resource configuration**: allowed regions, SKUs, tags.
- "Ensure VMs are only deployed to West Europe" is **Policy**. "Find every file containing credit card numbers across Azure and Amazon S3" is **Purview**.
:::

## Azure Policy

**Azure Policy** lets you **create, assign and manage policies that control or audit your resources**, so that resource configurations stay **compliant with your corporate standards**. It focuses on **what** resources and configurations are allowed. It doesn't care **who** is deploying.

### Policy definitions and initiatives

| Term | Meaning |
|---|---|
| **Policy definition** | A single rule plus an effect, e.g. "Allowed locations", "Allowed virtual machine size SKUs", "Require a tag on resources". |
| **Initiative** (initiative definition, also called a *policy set*) | A **group of related policy definitions** tracked together for a larger goal, e.g. a regulatory compliance initiative or a security benchmark. Some built-in initiatives contain **100+** policies. |
| **Assignment** | Applying a definition or initiative to a **scope** (management group, subscription, resource group, or an individual resource). |
| **Exemption / exclusion** | Carving out a resource or child scope from an assignment. |

Azure Policy ships with **many built-in policy and initiative definitions** (for storage, networking, compute, security, monitoring...). You can also write **custom** definitions in JSON.

### Policy vs initiative vs blueprint {#policy-vs-initiative-vs-blueprint}

Think of it as **one rule → a rulebook → a complete starter kit**:

| | **Policy** (definition) | **Initiative** | **Blueprint** *(retiring)* |
|---|---|---|---|
| **Is…** | **One rule** + what happens when it's broken (the effect) | A **bundle of policies** with one goal | A **package** for setting up a whole **new environment** |
| **Contains** | A condition, e.g. *location is not West Europe* → **deny** | Policies only (sometimes 100+) | **Policy/initiative assignments + RBAC role assignments + ARM templates + resource groups** |
| **Everyday analogy** | "No shoes inside" | The building's **fire-safety code**: 40 rules, checked together | The **plan for a new office**: the floor plan, the house rules **and** who gets which key |
| **Example** | *Allowed locations* | *ISO 27001* or a security benchmark | "Every new project subscription starts with this network, these policies and these roles" |
| **Exam keyword** | "restrict / enforce **one** setting" | "**group** related policies", "track **compliance** against a standard" | "**new environments**", "**repeatable** set of governance + resources" |

<div class="sb-diagram">
  <div class="box mg"><div class="lbl">📦 Blueprint <small>"new environment" starter kit · retiring Jan 31, 2027</small></div>
    <div class="row">
      <div class="box sub"><div class="lbl">📚 Initiative <small>a bundle of policies</small></div>
        <div class="chips"><span class="chip">📏 Policy: allowed locations</span><span class="chip">📏 Policy: require tag <code>CostCenter</code></span><span class="chip">📏 Policy: allowed VM SKUs</span></div>
      </div>
      <div class="box rg"><div class="lbl">➕ What only a blueprint adds</div>
        <div class="chips"><span class="chip">👤 RBAC role assignments</span><span class="chip">📄 ARM templates (e.g. a VNet)</span><span class="chip">🗂️ Resource groups</span></div>
      </div>
    </div>
  </div>
  <div class="note">A policy or initiative does nothing until you <strong>assign</strong> it to a scope (management group, subscription, resource group). The assignment is <strong>inherited</strong> by everything below.</div>
</div>

::: tip Remember
**Policy** = one **rule**. **Initiative** = a **rulebook** (group of policies). **Blueprint** = **rules + roles + resources** for a new environment.
:::

### Policy effects

Every policy definition has **one effect** that decides what happens when a resource matches the rule:

| Effect | What it does |
|---|---|
| **deny** | **Blocks** the create or update request. The resource is never deployed. |
| **audit** | Allows the request but **logs a warning** and marks the resource **non-compliant**. |
| **append** | Adds extra fields to the request (e.g. an IP rule). |
| **modify** | Adds, updates or removes **properties or tags** on create/update. It can also fix existing resources through a **remediation task**. |
| **auditIfNotExists** | Audits when a related resource is missing (e.g. a VM without an antimalware extension). |
| **deployIfNotExists** | **Deploys** the related resource when it's missing (e.g. enable diagnostic settings). Can remediate existing resources. |
| **denyAction** | Blocks specific actions, e.g. **delete**, on matching resources. |
| **disabled** | The policy isn't evaluated. Useful for testing. |

Microsoft's full list of supported effects also includes **addToNetworkGroup**, **manual** and **mutate**. You won't need these for AZ-900.

### Scope and inheritance

- Policies can be assigned at **management group, subscription, resource group** (and resource) level.
- Policies are **inherited**: assign at a subscription and **every resource group and resource in it** is evaluated.
- When several assignments overlap, the result is **cumulative most restrictive**: a resource has to pass every one of them.
- Azure Policy is a **default-allow, explicit-deny** system, the opposite of RBAC, which is **default-deny, explicit-allow**.

### Existing resources and remediation

- Policy is evaluated when resources are **created or updated**, **and** periodically against **resources that already exist**, including those created **before** the policy was assigned.
- An **existing** resource that breaks a **deny** policy is **not deleted or changed**. It is reported as **non-compliant** in the compliance dashboard.
- For **modify** and **deployIfNotExists** policies, you can run a **remediation task** to fix existing non-compliant resources. Example: add a missing `AppName` tag automatically.
- Azure Policy also integrates with **Azure DevOps** (CI/CD pipeline policies before and after deployment).

::: info Keywords
"**only allow** resources in specific **regions**", "**restrict VM sizes / SKUs**", "**require a tag**", "**enforce** organisational **standards**", "**compliance** dashboard of resources", "**prevent** deployment of non-compliant resources" → **Azure Policy**
:::

::: danger EXAM TRAP: Azure Policy doesn't delete existing resources
Assigning a **deny** policy **doesn't remove** non-compliant resources that already exist. It **flags them as non-compliant** and blocks **new** non-compliant creates and updates.
:::

## Resource locks

A **resource lock** prevents resources from being **accidentally deleted or changed**. Locks override permissions, so they protect a resource **even from people who have full access to it**.

::: warning Correction
You'll often read that a lock stops *"**other users** in your organization"*. A lock applies to **everyone**, **including you** (the person who created it) and every **Owner**. That's the point: it protects against *your own* mistakes too. And remember: **"the lock overrides any permissions the user might have"**.
:::

### Lock types

| Lock (portal name) | API / CLI name | Read | Modify | Delete |
|---|---|:-:|:-:|:-:|
| **Delete** | **CanNotDelete** | Yes | Yes | **No** |
| **Read-only** | **ReadOnly** | Yes | **No** | **No** |

- **CanNotDelete**: authorized users can still **read and modify** the resource but **can't delete** it.
- **ReadOnly**: authorized users can **read** the resource but **can't update or delete** it. This is similar to restricting **all** users to the **Reader** role.

### Locks apply to everyone

- Locks apply **regardless of RBAC permissions**, to **all users and roles**, **including Owners**.
- To delete or change a locked resource, you first **remove the lock**, then perform the action (a **two-step process**). You can only do this if you have permission to manage locks.
- Locks apply only to **control plane** operations (requests to `management.azure.com`), **not data plane** operations. A ReadOnly lock on a SQL server still lets you insert, update and delete rows in its databases. A lock on a storage account doesn't stop someone with the keys from deleting blobs through the data plane.

### Lock inheritance

- You can lock a **subscription, resource group or individual resource**. You **can't** lock a management group.
- Locks are **inherited**: a lock on a resource group applies to **all resources in it, including resources added later**.
- The **most restrictive** lock in the inheritance chain wins.
- If **one** resource in a resource group has a Delete lock, **deleting the whole resource group fails**. No partial deletion happens.

### Who can create or delete locks

You need access to `Microsoft.Authorization/*` or `Microsoft.Authorization/locks/*` actions. Among the built-in roles, **Owner** and **User Access Administrator** have this. **Contributor does not**, so a Contributor can't remove a lock. You can also create a custom role with these actions.

### ReadOnly lock side effects

A ReadOnly lock blocks **POST** requests to Azure Resource Manager, so some operations that look like "reads" fail too:

| ReadOnly lock on... | Unexpected result |
|---|---|
| A **storage account** | Users **can't list the account keys** (List Keys is a POST). You can't create blob containers through the control plane, and you can't assign RBAC roles scoped to the account. |
| A **resource group containing VMs** | **Nobody can start or restart** the VMs (POST operations). |
| A **resource group containing an App Service plan** | You **can't scale** the plan up or out. |
| A **resource group** | You can't **move** resources in or out of it. |
| A **subscription** | **Azure Advisor** can't work properly because it can't store its results. |

::: info Keywords
"prevent **accidental deletion**", "even **administrators / Owners** must not delete", "protect a critical resource" → **Delete (CanNotDelete) lock** · "nobody may **change** the configuration" → **ReadOnly lock**
:::

## RBAC vs Azure Policy vs resource locks vs tags

| | **Azure RBAC** | **Azure Policy** | **Resource locks** | **Tags** |
|---|---|---|---|---|
| **Question it answers** | **WHO** can do **WHAT** on which scope? | **WHAT** resources and configurations are **allowed**? | Can **anyone** delete or change this? | What **is** this resource (owner, cost center, env)? |
| **Focus** | Users, groups, service principals, managed identities | Resource **properties** (location, SKU, tags...) | Protection from **accidental** delete or modify | **Metadata** for organising and reporting |
| **Default stance** | Deny unless a role allows it | Allow unless a policy denies it | n/a | n/a |
| **Applies to Owners?** | Owners have full access | Yes, Policy applies to everyone, Owners included | **Yes**, blocks even Owners | n/a |
| **Inherited by child scopes?** | **Yes** | **Yes** | **Yes** | **No** (unless Azure Policy adds or inherits them) |
| **Evaluates existing resources?** | n/a | **Yes** (compliance reporting, remediation) | n/a | n/a |
| **Typical example** | Give the help desk *Virtual Machine Contributor* on one resource group | Only allow deployments in *West Europe* and *North Europe* | Delete lock on the production database | `CostCenter = 1234`, `Environment = Prod` |

::: tip Remember
**RBAC = WHO**, **Policy = WHAT / WHERE / HOW configured**, **Lock = OOPS protection**, **Tag = LABEL**.
And for inheritance: **RBAC, Policy and Locks flow down. Tags don't.**
:::

::: danger EXAM TRAP: "Give the user Reader instead of using a lock"
RBAC can stop **some** users from deleting, but a **lock** is the only option that also protects against **Owners and admins** making a mistake. If the question says "**all users, including administrators**" or "**accidental** deletion", the answer is a **lock**, not RBAC.
:::

::: danger EXAM TRAP: Policy vs RBAC for "only allow VM size X"
"Users must only be able to create VMs of size B2s" → **Azure Policy** (allowed SKUs). RBAC can't restrict a property like VM size. It only decides whether you can create VMs at all.
:::

## Azure Blueprints (retiring)

**If you see it:** **Azure Blueprints** (always a *preview* service) packaged **role assignments, policy assignments, ARM templates and resource groups** into a versioned, repeatable environment definition.

- According to Microsoft Learn, Azure Blueprints (Preview) is being **retired on January 31, 2027**, with a **phased retirement that began July 31, 2026**.
- Microsoft recommends migrating to **Deployment Stacks** (recommended) and **Template Specs**.
- Blueprints is **not** in the current skills outline. If an old-style question mentions it, the idea was "repeatable deployment of a **governed environment** (policies + RBAC + templates)".

::: warning Correction
Many courses present Blueprints as a current tool next to Policy and initiatives. They're out of date: Blueprints was **always a preview**, its **phased retirement began July 31, 2026**, and it's **retired on January 31, 2027**. Microsoft's definition is *"a package or container for composing focus-specific sets of standards, patterns, and requirements"*. Know it well enough to recognize it. The **current** exam focuses on **Policy, initiatives and locks**.
:::

## Service Trust Portal

Not in the current skills outline, but still part of the Learn module. The **Microsoft Service Trust Portal** gives access to Microsoft's **security, privacy and compliance** documentation, such as **independent audit reports** (SOC, ISO, and others), whitepapers and compliance guides about Microsoft cloud services. It's where you **download Microsoft's compliance reports**. It doesn't scan or govern your own resources.

## Exam traps

::: danger EXAM TRAP: an Owner can't delete a locked resource
Being Owner **doesn't bypass** a lock. The Owner must **remove the lock first** (Owners can, because they have `Microsoft.Authorization/locks/*`), and only then delete the resource.
:::

::: danger EXAM TRAP: ReadOnly is stricter than it sounds
A ReadOnly lock can stop VMs from **starting or restarting**, stop storage **keys from being listed**, and stop App Service plans from **scaling**. All of these are POST operations.
:::

::: danger EXAM TRAP: initiative ≠ assignment ≠ management group
An **initiative** is a **group of policy definitions**. A **management group** is a container of subscriptions. Questions that ask "how do you group related policies?" want **initiative**.
:::

## Quick self-check

1. Prevent anyone, including subscription Owners, from deleting a production storage account. → *Delete (CanNotDelete) resource lock*
2. Ensure resources can only be deployed in EU regions. → *Azure Policy (Allowed locations)*
3. Group 30 related security policies so you can assign and track them together. → *Policy initiative*
4. Classify sensitive data across Azure SQL, on-prem SQL Server and Amazon S3. → *Microsoft Purview*
5. A ReadOnly lock is on a resource group, and a VM in it won't restart. Why? → *Restart is a POST operation, which ReadOnly blocks*
6. A Contributor wants to remove a lock. Can they? → *No. That needs `Microsoft.Authorization/locks/*` (Owner or User Access Administrator).*
7. What does a blueprint contain that an initiative doesn't? → *RBAC role assignments, ARM templates and resource groups. An initiative contains only policies.*
8. You created a Delete lock yourself. Can you delete the resource without removing the lock? → *No. Locks apply to everyone, including the person who created them.*

Want more? Head to the [Drill](/exam/drill?topic=governance-compare).

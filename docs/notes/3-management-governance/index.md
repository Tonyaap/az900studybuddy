---
title: 3 · Management & governance (30–35%)
order: 0
outline: deep
---

# Domain 3: Describe Azure management and governance (30–35%)

> **Skills outline (as of July 20, 2026):**
> - **Describe cost management in Azure:** factors that can affect costs; the pricing calculator; cost management capabilities; the purpose of tags
> - **Describe features and tools in Azure for governance and compliance:** the purpose of Microsoft Purview; Azure Policy; resource locks
> - **Describe features and tools for managing and deploying Azure resources:** the Azure portal; Azure Cloud Shell, Azure CLI and Azure PowerShell; the purpose of Azure Arc; infrastructure as code (IaC); Azure Resource Manager (ARM) and ARM templates
> - **Describe monitoring tools in Azure:** the purpose of Azure Advisor; Azure Service Health; Azure Monitor, including Log Analytics, alerts and Application Insights

This domain is worth about a third of the exam. Most of its questions are "which tool should you use?" questions, so the comparison tables on each page are the most valuable thing to memorise.

## Pages in this domain

| # | Page | One-line summary |
|---|---|---|
| 1 | [Cost management](./cost-management) | What drives your bill (inbound data is generally free, outbound is charged), the pricing calculator vs the retired TCO calculator, discounts (Spot 90% · reservations 72% · Hybrid Benefit), Microsoft Cost Management (cost analysis, alerts, budgets), and tags (**not inherited**). |
| 2 | [Governance & compliance](./governance-compliance) | Microsoft Purview (data governance plus risk & compliance), Azure Policy (definitions, initiatives, effects), resource locks (CanNotDelete / ReadOnly, **even Owners are blocked**), and the RBAC vs Policy vs locks vs tags table. |
| 3 | [Tools & deployment](./tools-deployment) | The portal, Cloud Shell (Bash **or** PowerShell), Azure CLI vs Azure PowerShell, Azure Arc (Azure management for non-Azure resources), declarative vs imperative IaC, and ARM, ARM templates and Bicep. |
| 4 | [Monitoring](./monitoring) | Azure Advisor (5 recommendation categories), Azure status vs Service Health vs Resource Health, and Azure Monitor with Log Analytics (KQL), alerts and action groups, and Application Insights. |

## The domain on one page

| You need to... | Use |
|---|---|
| Estimate what new Azure resources will cost **before** deploying | **Pricing calculator** |
| See what you **actually spent**, set a **budget** and get **alerts** | **Microsoft Cost Management** |
| Label resources for cost reporting (cost centre, environment) | **Tags** |
| Discover, classify and govern **data** across on-prem, multicloud and SaaS | **Microsoft Purview** |
| Allow or deny **what** can be deployed (allowed regions, VM sizes, required tags) | **Azure Policy** |
| Control **who** can do what | **Azure RBAC** |
| Stop **anyone**, even an Owner, from accidentally deleting or changing a resource | **Resource lock** |
| Manage on-prem, other-cloud or edge servers and Kubernetes **from Azure** | **Azure Arc** |
| Deploy the same environment repeatably from declarative code | **ARM templates / Bicep** |
| Get best-practice **recommendations** (cost, security, reliability...) | **Azure Advisor** |
| Find out whether **Azure itself** has a problem affecting **your** services or regions | **Azure Service Health** |
| Find out whether **one specific resource** is healthy | **Resource Health** |
| Collect metrics and logs, query with KQL, and alert | **Azure Monitor** (Log Analytics, alerts) |
| Monitor a web app's response times, failures and dependencies | **Application Insights** |

Want to practise? Head to the [Drill](/exam/drill?domain=management-governance).

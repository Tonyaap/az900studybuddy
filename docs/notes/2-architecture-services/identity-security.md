---
title: Identity, access & security
order: 5
outline: deep
---

# Identity, access and security

> **Skills outline:** *Describe Azure identity, access, and security* (Domain 2, Describe Azure architecture and services, 35–40%)
> - Describe directory services in Azure, including Microsoft Entra ID and Microsoft Entra Domain Services
> - Describe authentication methods in Azure, including single sign-on (SSO), multifactor authentication (MFA), and passwordless
> - Describe external identities in Azure
> - Describe Microsoft Entra Conditional Access
> - Describe Azure role-based access control (RBAC)
> - Describe the concept of Zero Trust
> - Describe the purpose of the defense-in-depth model
> - Describe the purpose of Microsoft Defender for Cloud

## Authentication vs authorization

| | **Authentication (AuthN)** | **Authorization (AuthZ)** |
|---|---|---|
| Question it answers | **"Who are you?"** Prove your identity | **"What are you allowed to do?"** |
| Happens | **First** | **After** authentication |
| Azure examples | Password, **MFA**, **SSO**, **passwordless**, Microsoft Entra ID sign-in | **Azure RBAC** role assignments, Microsoft Entra roles |
| Analogy | Showing your passport at the airport | Your boarding pass deciding which plane you board |

Conditional Access sits **between the two**: it runs **after the first authentication factor** and decides whether to grant access, block it, or demand more proof (for example MFA).

::: tip Remember
Auth**N** = ide**N**tity. Auth**Z** = permissions (**Z** like "aZZess").
:::

## Microsoft Entra ID

::: tip 🔐 See it
Create a user, a group and a Conditional Access policy yourself: [Demo: Entra ID & Conditional Access](./demo-entra).
:::

**Microsoft Entra ID** (formerly **Azure Active Directory / Azure AD**) is Microsoft's **cloud-based identity and access management (IAM) service**. It lets users sign in to **Microsoft cloud apps** (Microsoft 365, the Azure portal, …) and to **cloud apps you develop**. Microsoft runs it as a **global** service.

In Microsoft's words: employees use it to sign in and access
- **external resources**: Microsoft 365, the Azure portal and thousands of SaaS apps
- **internal resources**: apps on your corporate network and your own custom cloud apps

**Users and groups live in your Entra tenant**, not in a subscription or resource group. A tenant can be trusted by many subscriptions, and each subscription trusts exactly one tenant.

What it provides:

| Capability | Examples |
|---|---|
| **Authentication** | Verifying identity, **self-service password reset (SSPR)**, **MFA**, a custom **banned-password list**, **smart lockout** |
| **Single sign-on (SSO)** | One identity for many applications |
| **Application management** | **Application Proxy** (publish on-prem apps), **SaaS app** integration, **My Apps** portal |
| **Device management** | Device registration, integration with **Microsoft Intune**, **device-based Conditional Access** |

Who uses it: **IT administrators** (control access), **app developers** (add SSO to apps), **users** (self-service such as password reset) and **online service subscribers** (Microsoft 365, Office 365, Azure and Dynamics CRM Online already use it).

- Once on-prem AD is connected to Entra ID, Microsoft can also **detect suspicious sign-ins** (unexpected locations, unknown devices). On-prem AD alone doesn't monitor sign-in behaviour.
- Licences: **Free**, **Microsoft Entra ID P1** (adds **Conditional Access**) and **P2** (adds Identity Protection risk-based policies and Privileged Identity Management).

### Microsoft Entra Connect

*Often skipped in video courses.* Microsoft's own course covers it in the directory services unit.

Many companies already have an **on-premises Active Directory (AD DS)** with all their employees in it. Without a connection, that AD and Entra ID are **two separate identity sets** to maintain: two accounts and two passwords per employee. **Microsoft Entra Connect** (formerly **Azure AD Connect**) bridges the gap. It **synchronizes user identities between on-premises Active Directory and Microsoft Entra ID**, so users get **one identity** and a consistent experience (**SSO, MFA, self-service password reset**) for both on-prem and cloud resources. This setup is called **hybrid identity**.

<div class="sb-diagram">
  <div class="cap">🔄 Hybrid identity: one account, on-premises and in the cloud</div>
  <div class="flow"><div class="node">🏢 On-premises Active Directory<small>where the employees already exist</small></div><div class="arrow private">Microsoft Entra Connect<br>syncs users and groups</div><div class="node ok">☁️ Microsoft Entra ID<small>same user, same sign-in</small></div><div class="arrow">sign in</div><div class="node">Microsoft 365 · Azure portal · SaaS apps</div></div>
  <div class="flow"><div class="node">☁️ Microsoft Entra ID</div><div class="arrow">one-way only</div><div class="node">🏛️ Entra Domain Services<small>managed domain for legacy apps (next section)</small></div></div>
  <div class="note">A <strong>cloud-only</strong> company (no on-prem AD) doesn't need Entra Connect: it creates users directly in Entra ID. Connected, Microsoft can also spot <strong>suspicious sign-ins</strong> (unexpected locations, unknown devices), which on-prem AD alone doesn't monitor.</div>
</div>

- **Microsoft Entra Connect Sync** is the classic **sync engine you install on an on-premises server**.
- **Microsoft Entra Cloud Sync** is the newer, **cloud-managed** option. It uses a lightweight provisioning agent on-prem, and you configure it in the cloud. Microsoft says Cloud Sync **is replacing Connect Sync**, which retires once Cloud Sync can do everything it does. The AZ-900 course only names **Microsoft Entra Connect**.
- Sync runs mainly **on-prem → Entra ID**. Microsoft's course says changes flow between both systems; for example, a password reset in the cloud can be written back to on-prem AD.

#### Which "sync" is which? {#which-sync-is-which}

Four different things sync, and exam distractors swap them:

| Name | Syncs | Between | Keyword |
|---|---|---|---|
| **Microsoft Entra Connect** | **User identities** (users, groups, sign-in) | **On-prem AD ↔ Microsoft Entra ID** | "**hybrid identity**", "**same credentials** on-prem and in Microsoft 365", "avoid **two sets of identities**" |
| Entra ID → **Entra Domain Services** | Users, groups, credentials | **One-way**: Entra ID → managed domain | "legacy app needs **Kerberos/LDAP**" |
| **Cross-tenant synchronization** | Users, as **B2B collaboration users** | **Entra tenant → Entra tenant** (one organization) | "two tenants after an **acquisition**", "multitenant organization" |
| **Azure File Sync** | **Files**, not identities | **Windows file server ↔ Azure Files** | "cache file shares on a **local Windows Server**" |

::: info Keywords
"**on-premises Active Directory** + Microsoft Entra ID", "**hybrid identity**", "sign in to Microsoft 365 with their **existing on-prem username and password**", "maintain **one** set of identities" → **Microsoft Entra Connect**
:::

::: danger EXAM TRAP: Entra Connect vs Entra Domain Services
Both mention "on-prem AD" and "Entra", so they're easy to swap:
- **Entra Connect** = a **sync tool**. It **connects your existing on-prem AD** to Entra ID. It provides **no domain controllers**.
- **Entra Domain Services** = a **managed domain in Azure** (domain join, Group Policy, Kerberos/LDAP) for **legacy apps**. Microsoft runs **two domain controllers** for you.

"Users need the same credentials on-prem and in Microsoft 365" → **Connect**. "A lifted-and-shifted app needs LDAP, without DCs to manage" → **Domain Services**.
:::

## Microsoft Entra Domain Services

**Microsoft Entra Domain Services** (formerly Azure AD Domain Services) provides **managed domain services**: **domain join, Group Policy, LDAP and Kerberos/NTLM authentication**, **without deploying, managing or patching domain controllers** in the cloud.

- **Why**: lift-and-shift **legacy applications** that **can't use modern authentication** (they need Kerberos, NTLM or LDAP) into Azure.
- **How**: you define a unique namespace (the domain name), and Azure deploys **two Windows Server domain controllers** (a **replica set**) in your chosen region. **Azure manages them** (patching, backups, encryption at rest).
- **Sync is ONE-WAY: Microsoft Entra ID → Entra Domain Services.** You can create resources directly in the managed domain, but they **aren't synced back** to Entra ID.
- **Hybrid flow**: on-prem AD DS → (Entra Connect) → Entra ID → (one-way) → managed domain.
- Users sign in with their **existing credentials**; existing groups and accounts carry over.

### Entra ID vs Entra Domain Services vs AD DS

| | **Microsoft Entra ID** | **Microsoft Entra Domain Services** | **AD DS on a VM / on-prem** |
|---|---|---|---|
| What | Cloud **IAM** (identity provider) | **Managed** traditional domain | Traditional domain you run yourself |
| Protocols | Modern web: **SAML, OAuth 2.0, OpenID Connect** | **Kerberos, NTLM, LDAP** | Kerberos, NTLM, LDAP |
| Domain join / **Group Policy** | No classic domain join or GPOs (cloud device join and Intune instead) | **Yes** | Yes |
| Who manages the domain controllers? | No DCs (SaaS) | **Microsoft** | **You** |
| Typical keyword | "sign in to **Microsoft 365 / SaaS apps**", "SSO", "MFA" | "**legacy app needs Kerberos/LDAP**", "domain-join Azure VMs **without managing DCs**" | "full control of the domain, schema extensions, forest trusts" |

::: danger EXAM TRAP: Entra ID ≠ cloud AD DS
"Microsoft Entra ID supports Group Policy and LDAP for domain-joined servers." → **No.** That's **Entra Domain Services** (or AD DS). Entra ID is a cloud IAM service built on web protocols.
:::

::: danger EXAM TRAP: sync direction
"Objects created in an Entra Domain Services managed domain are synced back to Entra ID." → **No.** Sync is **one-way** (Entra ID → managed domain).
:::

## Authentication methods

### How strong is each method? {#how-strong-is-each-method}

Microsoft's own ranking:

<div class="sb-diagram">
  <div class="ladder4">
    <div class="box step bad"><div class="lbl">❌ Bad</div><strong>Password</strong> only<div class="note">phishable, reused, guessable</div></div>
    <div class="box step"><div class="lbl">🙂 Good</div>Password + <strong>SMS</strong> or <strong>voice</strong> call</div>
    <div class="box step"><div class="lbl">👍 Better</div>Password + <strong>Authenticator app</strong> (push), <strong>software or hardware OATH</strong> token (OTP code)</div>
    <div class="box step ok"><div class="lbl">🏆 Best</div><strong>Passwordless</strong>: Windows Hello for Business, Authenticator app (phone sign-in), <strong>FIDO2 security key</strong></div>
  </div>
  <div class="scale"><span>◀ weakest</span><span>"the best password is <strong>no</strong> password" ▶</span></div>
</div>

::: danger EXAM TRAP: "MFA with SMS is the most secure option"
**No.** Password + SMS/voice is only **good**. Authenticator or OATH tokens are **better**. **Passwordless** methods are **best**, and they're also the **most convenient**.
:::

### Single sign-on (SSO)

**SSO** lets a user **sign in once** and use that credential to access **multiple applications**, including apps from different providers. Single sign-on based authentication systems are often called **"modern authentication"**.

- Fewer passwords → less password reuse, fewer **resets and lockouts**, and fewer help-desk tickets.
- One identity → when someone **leaves**, disable **one** account and their access to every connected app goes with it.
- **SSO is only as secure as the initial authenticator**, because every later connection relies on that first sign-in. That's why SSO is usually combined with MFA.

### Multifactor authentication (MFA)

**MFA** requires **two or more** elements **from different categories** to fully authenticate:

| Factor | Examples |
|---|---|
| **Something you know** | Password, PIN, answer to a challenge question |
| **Something you have** | Mobile phone (code, app notification), hardware token, security key |
| **Something you are** | **Biometrics**: fingerprint, face scan |

- **Microsoft Entra multifactor authentication** is the Microsoft service: users choose an extra form of authentication such as a **phone call** or **mobile app notification**.
- With MFA, a **stolen password alone isn't enough**.

#### Microsoft Authenticator app {#microsoft-authenticator-app}

One app, **two jobs**:

| Role | How |
|---|---|
| **Primary** authentication (passwordless) | Sign in to **any Microsoft Entra account** without a password: match the number on screen, confirm with fingerprint, face or PIN |
| **Additional verification** (2nd factor) | During **Microsoft Entra MFA** or **self-service password reset (SSPR)**: approve a push notification or type the **one-time code** |

- The user must **download the app** (Android or iOS) and **register** their account.
- Even without connectivity it shows a rotating **code**, because it also acts as a **software OATH token** (next section).

#### OATH tokens {#oath-tokens}

*What is an OATH token and how does it work?* **OATH TOTP** (Open Authentication, **Time-based One-Time Password**) is an **open standard** for generating **one-time codes**.

1. The token and Entra ID share a **secret key (seed)**.
2. Every 30 or 60 seconds, both sides compute `code = f(seed, current time)`, which gives the same 6 digits on both sides.
3. You type the code; Entra ID computes it too and compares. A code is useless a minute later.

| | **Software OATH token** | **Hardware OATH token** |
|---|---|---|
| What | An **app**: Microsoft Authenticator or another authenticator app | A **small device that looks like a key fob** with a display |
| Seed (secret key) | **Microsoft Entra ID generates** it; you load it into the app (scan a QR code) | **Pre-programmed** in the token by the vendor (some tokens are programmable) |
| Code refresh | About every 30 seconds | Every **30 or 60 seconds** |
| Good for | Anyone with a smartphone | Users who **can't or may not use a phone** (factory floor, secure areas) |

::: tip Remember
Both are **"something you have"**. An OATH code is a **second factor**, not passwordless: you still enter your password first.
:::

::: danger EXAM TRAP: two of the same factor ≠ MFA
A **password + a security question** are both "**something you know**", so they **aren't MFA**. MFA needs factors from **different categories**.
:::

### Passwordless authentication

**Passwordless** **removes the password entirely**. It replaces it with **something you have** (a trusted device) plus **something you are or know** (biometric or PIN). Microsoft positions it as **high security and high convenience**.

Microsoft Entra ID's three passwordless options (per Microsoft Learn):

| Method | Description | Best fit |
|---|---|---|
| **Windows Hello for Business** | **Biometric and PIN** credentials **tied to the user's PC**. PKI integration and built-in SSO | Information workers with their **own designated Windows PC** |
| **Microsoft Authenticator app** | Turns an **iOS or Android phone** into a strong passwordless credential: **match the number** shown, then confirm with **biometric or PIN** | Users with smartphones |
| **FIDO2 security keys** (passkeys) | **Unphishable** hardware keys (**USB, Bluetooth or NFC**) based on the open **FIDO2 / WebAuthn** standard | Shared PCs, high-security users, phones not allowed |

::: tip Remember
Security vs convenience: **Password only** = low security, high convenience. **MFA** = high security, lower convenience. **Passwordless** = **high security AND high convenience**.
:::

#### FIDO2 security keys {#fido2-security-keys}

**FIDO** = **Fast IDentity Online**, an open standard. A FIDO2 key (USB, NFC or Bluetooth) uses **public-key (asymmetric) cryptography**:

- When you register the key, it creates a **key pair**. The **public key** goes to Entra ID. The **private key never leaves the device**.
- At sign-in, Entra ID sends a **random challenge**. The key **signs** it with the private key (after you touch it or enter its PIN). Entra ID **verifies** the signature with the public key.

<div class="sb-diagram">
  <div class="flow"><div class="node">👤 User<small>enters username</small></div><div class="arrow">"prove it"</div><div class="node">☁️ Entra ID<small>sends a random challenge</small></div><div class="arrow">challenge</div><div class="node ok">🔑 FIDO2 key<small>signs it with the PRIVATE key (touch / PIN)</small></div><div class="arrow private">signed response</div><div class="node ok">✅ Entra ID<small>checks with the PUBLIC key → access</small></div></div>
  <div class="note">Nothing secret ever crosses the network. A fake (phishing) site can't reuse the signature: it's only valid for that one challenge, for the real site. That's why Microsoft calls FIDO2 <strong>phishing-resistant</strong>.</div>
</div>

#### Windows Hello vs Windows Hello for Business {#windows-hello-vs-windows-hello-for-business}

| | **Windows Hello** | **Windows Hello for Business** |
|---|---|---|
| For | **Personal** devices (a consumer feature) | **Organizations**: configured by IT (Group Policy or Intune) |
| How you sign in | **PIN** or **biometric gesture** (face, fingerprint) | Same gestures, backed by **key-based or certificate-based** authentication |
| Signs in to | Your device / Microsoft account | **Microsoft account, Active Directory account, Microsoft Entra account**, and identity providers or relying parties that support **FIDO2** |

- It **replaces the password** with strong **two-factor** authentication: the **device** (something you have) + **PIN or biometric** (something you know or are). The credential is **tied to that one PC**.
- It started in **Windows 10** and is in **Windows 11** too.

**Which password problems does it solve?** (your list)

| Problem with passwords | Why passwordless fixes it |
|---|---|
| Strong passwords are **hard to remember**, so users **reuse** them | Nothing to remember: a PIN or face |
| **Server breaches** expose symmetric credentials (password hashes) | The server stores only a **public key**, which is worthless to a thief |
| **Replay attacks** | Each sign-in signs a **fresh challenge**, so a recorded response can't be reused (see below) |
| **Phishing**: users type their password into a fake site | There's no password to type, and the key only works for the **real** site |

::: info What is a replay attack?
An attacker **records** a valid login message (a password or token sent over the network) and later **sends it again** ("replays" it) to sign in as you, **without ever knowing your password**. Passwords can be replayed because they're the same every time. Windows Hello and FIDO2 sign a **new random challenge** each time, so yesterday's recorded answer is useless today.
:::

## External identities

An **external identity** is a **person, device or service outside your organization's tenant**. **Microsoft Entra External ID** covers all the ways to interact securely with users outside your tenant. External users can **bring their own identities** (work account, government-issued digital identity, or a social identity such as Google or Facebook). **Their identity provider authenticates them; you control authorization.**

| Capability | What it does | Are they in your directory? |
|---|---|---|
| **B2B collaboration** | Let external users sign in with **their preferred identity** to **your** Microsoft apps or other internal apps (SaaS, custom) | **Yes**, typically as **guest users** |
| **B2B direct connect** | A **mutual, two-way trust** with **another Microsoft Entra tenant**, for heavy daily collaboration with **close business partners**. Currently supports **Teams shared channels**: external users work from **their own** Teams | **No** (visible in the Teams shared channel and Teams admin center reports) |
| **Microsoft Entra External ID for customers** (successor to **Azure AD B2C**) | **Customer identity and access management (CIAM)**: publish your own **SaaS or custom apps** (not Microsoft apps) to **consumers and customers**, with sign-up/sign-in (including social accounts) | Customers live in a **separate (external) tenant** |
| **Microsoft Entra multitenant organization** | **Several tenants that belong to one organization** collaborate as one, using **cross-tenant synchronization** (one-way sync that automatically creates, updates and removes users in the other tenants). Good for **conglomerates, mergers and acquisitions**, and separate dev/test/staging tenants | **Yes**, synced in automatically as B2B users |

<div class="sb-diagram">
  <div class="row">
    <div class="box"><div class="lbl">🤝 B2B collaboration</div>Partner's users = <strong>guests</strong> in <em>your</em> tenant<div class="note">"vendors use their own account to open our SharePoint"</div></div>
    <div class="box"><div class="lbl">🔗 B2B direct connect</div><strong>Two-way</strong> trust between two tenants, no guest accounts<div class="note">"Teams shared channel with a close partner"</div></div>
    <div class="box"><div class="lbl">🛒 External ID for customers</div><strong>Consumers</strong> sign up to <em>your app</em> (Google, Facebook, email)<div class="note">"customers of our web shop"</div></div>
    <div class="box"><div class="lbl">🏢🏢 Multitenant organization</div><strong>Your own</strong> tenants act as one company<div class="note">"we acquired Fabrikam; keep both tenants"</div></div>
  </div>
</div>

::: warning Correction
Older study material covers **Azure AD B2C** (Azure Active Directory B2C). Since **May 1, 2025** it's **no longer sold to new customers**: the successor is **Microsoft Entra External ID** (external tenants). The exam (and older practice questions) may still say "**Azure AD B2C**", so recognize both names. They mean the same thing: **identity for consumers of your own apps**.
:::

- **Azure AD B2C is no longer available to purchase for new customers (effective May 1, 2025).** New customer-facing apps use **Microsoft Entra External ID**. Existing B2C customers stay supported.
- **Guest access** can be granted by administrators **or authorized users**.
- Use **access reviews** to have guests (or a decision maker) **recertify** that they still need access, then remove the access that's no longer needed.

::: info Keywords
- "**partner/vendor** employees need access to **our** SharePoint/apps **with their own credentials**" → **B2B collaboration** (guest users)
- "**Teams shared channels** with another organization" → **B2B direct connect**
- "**consumers** sign up to **our app** with **Google/Facebook** accounts" → **Microsoft Entra External ID** (formerly Azure AD B2C)
:::

## Microsoft Entra Conditional Access

**Conditional Access** is the tool Microsoft Entra ID uses to **allow or deny access** to resources based on **identity signals**. It's Microsoft's **Zero Trust policy engine** and requires **Microsoft Entra ID P1** (or higher).

The whole flow in one picture:

<div class="sb-diagram">
  <div class="ca3">
    <div class="box"><div class="lbl">📡 Signals</div>
      <div class="chips" style="flex-direction:column">
        <span class="chip">👤 User &amp; location</span>
        <span class="chip">💻 Device</span>
        <span class="chip">🧩 Application</span>
        <span class="chip">⚠️ Real-time risk</span>
      </div>
    </div>
    <div class="ca-arrow">→</div>
    <div class="box sub"><div class="lbl">🔍 Verify every access attempt</div>
      <div class="chips" style="flex-direction:column">
        <span class="chip">✅ Allow access</span>
        <span class="chip">🔐 Require MFA</span>
        <span class="chip">⛔ Block access</span>
      </div>
    </div>
    <div class="ca-arrow">→</div>
    <div class="box rg"><div class="lbl">📂 Apps and data</div>Access to apps and data, only <strong>after</strong> the decision</div>
  </div>
</div>

**Signals → Decision → Enforcement:**

| Step | What happens | Examples |
|---|---|---|
| **Signals** | Information gathered at sign-in | **Who** (user/group/role), **where** (IP **location**), **what device** (compliant? managed?), **which application**, real-time **sign-in risk** |
| **Decision** | The policy evaluates the signals | **Allow full access**, **require MFA**, **require a compliant device**, or **block** |
| **Enforcement** | The decision is carried out | Access granted, MFA prompted, or access blocked |

When to use Conditional Access:

- **Require MFA** depending on the requester's **role, location or network** (for example MFA for admins, or only from outside trusted locations). This gives a **more granular MFA experience**: no prompt at a known location, but a prompt for unusual sign-ins.
- **Allow access only through approved client applications** (for example, only certain email apps can connect).
- **Require access only from managed devices** that meet your security and compliance standards.
- **Block access from untrusted sources**, such as unknown or unexpected locations.

### Conditional Access vs RBAC {#conditional-access-vs-rbac}

They aren't alternatives. They're **two different checks in a row**, and you have to pass **both**:

<div class="sb-diagram">
  <div class="cap">🚪 Three checks, in this order, every time you work in Azure</div>
  <div class="flow flow3">
    <div class="node">1️⃣ Authentication<small><strong>Who are you?</strong><br>password, MFA · Microsoft Entra ID</small></div>
    <div class="arrow">then</div>
    <div class="node">2️⃣ Conditional Access<small><strong>May you get in, under these conditions?</strong><br>location, device, app, risk → allow · require MFA · block</small></div>
    <div class="arrow">then</div>
    <div class="node ok">3️⃣ Azure RBAC<small><strong>What may you do, on which resource?</strong><br>Reader · Contributor · Owner, at a scope</small></div>
  </div>
  <div class="note">🏢 Think of an office building. Your <strong>badge</strong> proves who you are (authentication). The <strong>guard at the door</strong> checks the conditions: "not from abroad, not on an unknown laptop, show your second ID" (Conditional Access). Your <strong>keys</strong> decide which rooms you can open (RBAC). Getting past the guard doesn't give you extra keys, and a full key ring doesn't get you past the guard.</div>
</div>

| | **Conditional Access** | **Azure RBAC** |
|---|---|---|
| Question it answers | **May you get in?** Under which **conditions**? | **What may you do** once you're in? |
| Decides based on | **Signals**: user/group, **location/IP**, **device**, **app**, sign-in **risk** | **Role assignments**: who + role + **scope** |
| Outcomes | **Allow**, **require MFA**, **require a compliant device**, **block** | **Permissions**: read, create, delete, manage access… |
| Applies to | **Signing in** to apps (Microsoft 365, the Azure portal, SaaS apps) | **Azure resources**, through Azure Resource Manager |
| Part of | **Microsoft Entra ID** (needs **P1**) | **Azure** |
| Example | MFA when signing in from **outside the office**; block **other countries** | Helpdesk may **restart** VMs but **not delete** them |

Conditional Access **never grants permissions**, and RBAC **doesn't look at location or device**. Conditional Access also applies to **admins**: a policy can require MFA for an **Owner** who signs in to the Azure portal from home.

::: danger EXAM TRAP: Conditional Access vs RBAC
- **Conditional Access** decides **whether you can sign in / reach an app**, and **how** (MFA? compliant device?), **based on signals** (location, device, risk). It's about **access conditions**.
- **Azure RBAC** decides **what you can do** with Azure resources **once you're authorized** (read? create? delete?), **based on role assignments at a scope**.
- "Block sign-ins from outside the country" → **Conditional Access**. "Let the helpdesk restart VMs but not delete them" → **RBAC**.
:::

## Azure role-based access control (RBAC)

**Azure RBAC** follows the **principle of least privilege**: grant only the access needed to do the job. You **assign roles** (sets of permissions) to **security principals** (users, groups, service principals, managed identities) **at a scope**.

A role assignment has three parts: **who** (security principal) + **what** (role definition) + **where** (scope).

### Scopes and inheritance

These layers are called **scopes**. They're the same four levels as the **resource hierarchy** from 2.1: **management group → subscription → resource group → resource**.

<div class="sb-diagram">
  <div class="box mg"><div class="lbl">🗂️ Management group "Corp" <small>Reader for Auditors assigned here</small></div>
    <div class="box sub"><div class="lbl">🔑 Subscription "Production" <small>↓ Auditors can read (inherited)</small></div>
      <div class="box rg"><div class="lbl">📦 Resource group "rg-web" <small>Contributor for Cloud-Engineers assigned here</small></div>
        <div class="chips"><span class="chip">🖥️ vm-web01 <small>Engineers: Contributor (inherited) · Auditors: Reader (inherited)</small></span><span class="chip">🗄️ stweb <small>+ Lisa: Storage Blob Data Reader on this one resource</small></span></div>
      </div>
    </div>
  </div>
  <div class="note">Assign at the <strong>highest scope that's still least privilege</strong>. Everything below inherits it. Permissions add up (allow model).</div>
</div>

**Why "fine-grained"?** You can choose **exactly which actions** (hundreds of roles, or a custom role listing individual operations such as "restart a VM") at **exactly which scope** (down to one resource). Least privilege needs both.

**Scopes** (broad → narrow): **management group → subscription → resource group → resource**.

- **Inheritance flows down.** A role assigned at a parent scope is **inherited by all child scopes**. Owner at a management group can manage everything in every subscription under it; Reader at a subscription can view every resource group and resource in it.
- **Allow model (additive).** If one assignment grants **read** on a resource group and another grants **write**, you have **read AND write**.
- **Enforced through Azure Resource Manager (ARM)**: RBAC applies to any action that passes through ARM, whether from the **Azure portal, Cloud Shell, Azure PowerShell, Azure CLI** or the REST API. Security **inside your own application** is your application's job.

### Built-in roles

| Role | Can manage resources? | Can view? | Can grant access to others? |
|---|:-:|:-:|:-:|
| **Owner** | ✅ Full | ✅ | ✅ |
| **Contributor** | ✅ Full (create/manage/delete) | ✅ | ❌ **No** |
| **Reader** | ❌ | ✅ | ❌ |
| **User Access Administrator** | ❌ | ✅ | ✅ (manage user access only) |
| *(also)* **Role Based Access Control Administrator** | ❌ | ✅ | ✅ (manage role assignments; can be limited with conditions) |

Plus **hundreds of service-specific roles** (for example **Virtual Machine Contributor**) and **custom roles**.

::: danger EXAM TRAP: Contributor can't assign roles
"A user with the **Contributor** role can grant other users access to a resource group." → **No.** Only **Owner**, **User Access Administrator** (or Role Based Access Control Administrator) can manage access.
:::

### Azure roles vs Microsoft Entra roles

| | **Azure RBAC roles** | **Microsoft Entra roles** |
|---|---|---|
| Control access to | **Azure resources** (VMs, storage, VNets, …) | **Microsoft Entra resources** (users, groups, licences, app registrations, domains) |
| Examples | Owner, Contributor, Reader, User Access Administrator | **Global Administrator**, User Administrator, Billing Administrator |
| Scope | Management group, subscription, resource group, resource | Tenant (or administrative unit) |

A **Global Administrator** doesn't automatically have access to Azure resources, but **can elevate** themselves to **User Access Administrator at the root scope** (`/`).

## Zero Trust

**Zero Trust** assumes the **worst-case scenario** and protects resources with that expectation: **"trust no one, verify everything."** Instead of trusting everything **inside the corporate network** (the old model), it treats **every request as if it came from an uncontrolled network**.

The **three guiding principles** (exact Microsoft wording):

| Principle | Meaning |
|---|---|
| **Verify explicitly** | Always authenticate and authorize based on **all available data points** (identity, location, device health, workload, data classification, anomalies) |
| **Use least privilege access** | Limit user access with **just-in-time (JIT)** and **just-enough-access (JEA)**, risk-based adaptive policies and data protection |
| **Assume breach** | **Minimize blast radius** and **segment** access. Verify **end-to-end encryption**. Use analytics for visibility, threat detection and better defenses |

### Zero Trust vs traditional security {#zero-trust-vs-traditional-security}

<div class="sb-diagram">
  <div class="row">
    <div class="box"><div class="lbl">🏰 Traditional: castle and moat</div>
      A <strong>network perimeter</strong> (firewall) around the office. <strong>Inside = trusted</strong>.
      <div class="flow"><div class="node ok">💻 Office PC</div><div class="arrow private">inside, so trusted</div><div class="node">🗄️ Data</div></div>
      <div class="note">One stolen laptop or phished account inside → the attacker can move freely ("trust, but verify").</div>
    </div>
    <div class="box sub"><div class="lbl">🛂 Zero Trust: every request checked</div>
      Security is based on <strong>identity</strong>, not network location. <strong>No entity is trusted by default.</strong>
      <div class="flow"><div class="node">💻 Any PC, anywhere</div><div class="arrow backbone">identity ✔ device healthy ✔ risk low ✔</div><div class="node ok">🗄️ Data</div></div>
      <div class="note">Checked again on <strong>every</strong> access, even from the office.</div>
    </div>
  </div>
</div>

::: info What does "trust must be earned, compliance must be proven" mean?
Being **inside the network** no longer earns you anything. Every access attempt has to **show evidence**:
- **trust earned**: a strong sign-in (MFA or passwordless), a low risk score, a sensible location
- **compliance proven**: the device reports that it's **managed and compliant** (encrypted, patched, antivirus on), for example through Intune

No evidence, no access. And it's checked **every time**, not once a year in an audit. In Azure, **Conditional Access** is the engine that asks for this evidence.
:::

### JIT and JEA {#jit-and-jea}

JIT and JEA are the two halves of **least privilege**:

| | **Just-in-time (JIT)** | **Just-enough-access (JEA)** |
|---|---|---|
| Limits | **When / how long** you have access | **How much** you can do |
| Idea | Access is **off by default**. You request it, get it **for a few hours**, then it closes automatically | Only the permissions the task needs, no more |
| Azure examples | **JIT VM access** in **Defender for Cloud** opens RDP/SSH port 3389/22 only for your IP for, say, 3 hours. **Privileged Identity Management (PIM)** activates an admin role temporarily (Entra ID P2) | A **specific RBAC role** (Virtual Machine Contributor) instead of Owner, at the **narrowest scope** |

### Zero Trust in practice: six areas {#zero-trust-in-practice}

| Area | Zero Trust guidance |
|---|---|
| **Identities** | **Explicitly verified** with **strong authentication** using all data points; **least privilege** access |
| **Devices** | **Monitored** for health and compliance, and **updated** when needed |
| **Apps** | Only **approved apps** may access company data; permissions are managed |
| **Data** | **Classified, labeled and encrypted**, at rest and in transit |
| **Infrastructure** | **Version, configuration and JIT access** managed; **telemetry** used to detect anomalous activity |
| **Networks** | **Segmented** to limit access and **reduce threat exposure** (blast radius); real-time threat protection, end-to-end encryption, monitoring (Azure Firewall, intrusion detection) |

::: tip Zero Trust ↔ defense-in-depth
You noticed it: the six areas are **layers**. They're two views of the same idea. **Zero Trust** is the **mindset** ("trust nothing, verify every request"). **Defense-in-depth** is the **layered model** that puts controls at every level so one failure isn't fatal. On the exam:
- "**verify explicitly, least privilege, assume breach**" → **Zero Trust**
- "**layers** that slow down an attack" → **defense-in-depth**
:::

::: danger EXAM TRAP: Zero Trust principle names
Distractors like "**Trust but verify**", "**Trust the internal network**", "**Implicit trust**" or "**Grant maximum privilege**" are **wrong**. The three are **verify explicitly**, **use least privilege access** and **assume breach**.
:::

## Defense-in-depth

**Defense-in-depth** is a **layered approach that doesn't rely on one method** to completely protect your environment. It's a **concept (a strategy), not a product** you can buy or deploy. It protects data with **a series of layers**, so that **if one layer is breached, the next one is already in place**. It removes reliance on any single layer, **slows down** an attack and generates **alerts** that security teams can act on.

The **7 layers**, from **outermost** to **innermost** (data at the centre):

| # | Layer | Purpose | Examples |
|:-:|---|---|---|
| 1 | **Physical security** | **First line of defense**: protect the computing hardware in the datacenter | Building access control, datacenter security (Microsoft's job in the cloud) |
| 2 | **Identity & access** | Control access to infrastructure and change control | **SSO, MFA**, auditing sign-ins and changes, Microsoft Entra ID |
| 3 | **Perimeter** | Filter **large-scale network attacks** before they hit users | **DDoS protection**, **perimeter firewalls** (Azure Firewall) |
| 4 | **Network** | Limit communication between resources | **Segmentation**, **NSGs**, **deny by default**, restrict inbound internet access, secure connectivity to on-prem |
| 5 | **Compute** | Secure access to **virtual machines** | Endpoint protection, **patching**, closing unused ports, JIT VM access |
| 6 | **Application** | Make sure apps are **secure and free of vulnerabilities** | Secure development, storing secrets in **Azure Key Vault** |
| 7 | **Data** | Control access to business and customer **data** | **Encryption at rest and in transit**, access control, Key Vault for keys |

::: tip Remember
Outside → inside: **"Please Inspect People's Nasty Computer Apps Daily"**
**P**hysical → **I**dentity & access → **P**erimeter → **N**etwork → **C**ompute → **A**pplication → **D**ata.
:::

::: danger EXAM TRAP: the order of the layers
- **Identity & access comes 2nd**, *before* Perimeter. That surprises people who think "network first".
- **Perimeter (DDoS/firewall) comes before Network (NSG/segmentation).**
- **Data is the innermost layer**; **physical** is the outermost.
- Matching traps: DDoS protection → **Perimeter**. NSG rules → **Network**. MFA → **Identity & access**. VM patching → **Compute**. Encryption → **Data**.
:::

## Encryption and Azure Key Vault {#encryption-and-key-vault}

::: info Why this section exists
The skills outline (July 20, 2026) doesn't list encryption. But Microsoft's Learn module for this domain now has a unit called *"Describe encryption and key management in Azure"*, and the outline says related topics may be covered. Know the basics below.
:::

| | **Encryption at rest** | **Encryption in transit** |
|---|---|---|
| Protects data that is… | **Stored**: databases, disks, storage accounts | **Moving** between services, application tiers, APIs and users |
| Example | Customer records in Azure SQL Database and Azure Storage | The same records on their way from the web app to the user's browser (TLS) |

A strong security posture uses **both**.

**Azure Key Vault** is, in Microsoft's words, *"the primary Azure service for secure key and secret storage"*. It securely stores, and controls access to, three kinds of things:

<div class="sb-diagram">
  <div class="cap">🗝️ Azure Key Vault: one central, locked place instead of passwords in code</div>
  <div class="chips"><span class="chip">🔑 <strong>Secrets</strong> <small>connection strings, passwords</small></span><span class="chip">🔐 <strong>Encryption keys</strong> <small>for data at rest and in transit</small></span><span class="chip">📜 <strong>Certificates</strong> <small>TLS/SSL</small></span></div>
  <div class="note">✅ <strong>Access control</strong>: who can view, use or rotate a key (separation of duties) · 🔄 <strong>Rotation</strong>: rotation policies and alerts before a key expires · 📋 <strong>Auditing</strong>: who used which key or secret, and when. Apps fetch secrets at runtime with a <strong>managed identity</strong>, so there are no hard-coded credentials.</div>
</div>

::: info Keywords
"connection string or password **in the code / config file**", "store **secrets, keys and certificates** centrally", "**rotate** keys", "**audit** key usage" → **Azure Key Vault**
:::

::: danger EXAM TRAP: Key Vault vs Defender for Cloud vs Purview
- **Key Vault** **stores** secrets, keys and certificates.
- **Defender for Cloud** **assesses** your security posture (secure score, recommendations, alerts). It stores no secrets.
- **Microsoft Purview** **discovers and classifies** your data (governance).

"Where should the app's database password live?" → **Key Vault**.
:::

## Microsoft Defender for Cloud

**Microsoft Defender for Cloud** is a **monitoring tool for security posture management and threat protection**. It monitors your **cloud, on-premises, hybrid and multicloud** environments and provides **guidance (recommendations) and alerts** to strengthen your security posture.

::: info Two definitions you may see on the exam
- **Older wording, still used in many courses:** "a **unified infrastructure security management system** that strengthens the security posture of your **cloud and on-premises datacenters**". This is the classic wording from when the product was called **Azure Security Center**. It's still accurate.
- **Current Learn wording:** "a **monitoring tool for security posture management and threat protection**" across **cloud, on-premises, hybrid and multicloud**.

Either way the keywords are the same: **security posture**, **recommendations**, **threat protection**, **Azure + on-premises + AWS + GCP**. It gives guidance for **compute, data, network, storage, app** and other services.
:::

It combines two big capabilities:

| Capability | What it means |
|---|---|
| **Cloud security posture management (CSPM)** | **Assess** configuration against best practices (the **Microsoft cloud security benchmark**), show **recommendations** and calculate a **secure score**. **Foundational CSPM is free** and on by default for Azure subscriptions |
| **Cloud workload protection (CWP)** | The paid **Defender plans** (Defender for Servers, Storage, SQL, Containers, App Service, Key Vault, …) **detect threats** and raise **security alerts** |

Coverage:

- **Azure-native**: many Azure services are protected **without any deployment**. It's built into Azure (PaaS services like App Service, SQL, Storage; networks with **just-in-time VM access**).
- **Hybrid / on-premises**: protect non-Azure servers by connecting them with **Azure Arc**.
- **Multicloud**: connect **AWS** and **Google Cloud Platform (GCP)** accounts. Examples: CSPM recommendations for AWS resources, **Defender for Containers** on **Amazon EKS**, **Defender for Servers** on **EC2**.

**Assess, Secure, Defend:**

| Need | How |
|---|---|
| **Continuously assess** | Know your security posture. **Vulnerability assessment** for VMs, container registries and SQL servers. Integrates with **Microsoft Defender for Endpoint** |
| **Secure** | Harden resources with policies (built on **Azure Policy**) and the **Microsoft cloud security benchmark**. Recommendations are grouped into security controls that roll up into the **secure score** |
| **Defend** | **Security alerts** (affected resources, remediation steps, optionally trigger a **Logic App**), **kill-chain analysis** to correlate alerts, and **advanced threat protection** (just-in-time VM access, adaptive application controls) |

### A tour of Defender for Cloud {#defender-for-cloud-tour}

What you see when you open **Microsoft Defender for Cloud** in the Azure portal, with the kind of example the exam likes to ask about:

<div class="sb-diagram">
  <div class="row">
    <div class="box sub"><div class="lbl">📊 Overview <small>secure score</small></div>One <strong>percentage</strong> for your security posture across Azure, AWS and GCP. Higher = more recommendations fixed.</div>
    <div class="box"><div class="lbl">✅ Recommendations <small>CSPM · assess / secure</small></div>
      <div class="chips" style="flex-direction:column">
        <span class="chip">Accounts with owner permissions should be <strong>MFA enabled</strong></span>
        <span class="chip">Management ports of VMs should be protected with <strong>just-in-time</strong> access</span>
        <span class="chip">Storage accounts should <strong>restrict network access</strong></span>
        <span class="chip">Machines should have <strong>vulnerability findings resolved</strong> / system updates installed</span>
      </div>
    </div>
  </div>
  <div class="row" style="margin-top:10px">
    <div class="box"><div class="lbl">📜 Regulatory compliance</div>Your score against the <strong>Microsoft cloud security benchmark</strong> (default). Add standards like ISO 27001 or PCI DSS.</div>
    <div class="box"><div class="lbl">🚨 Security alerts <small>CWP · defend</small></div>From the paid <strong>Defender plans</strong>: e.g. "suspicious sign-in to a VM", "malware uploaded to storage". Each alert lists the affected resource and remediation steps.</div>
    <div class="box rg"><div class="lbl">🌐 Environment settings</div>Connect <strong>AWS</strong> and <strong>GCP</strong> accounts (connectors). On-premises servers come in through <strong>Azure Arc</strong>. Turn Defender plans on per subscription.</div>
  </div>
</div>

::: info Keywords
"**secure score**", "**security posture**", "recommendations to harden resources", "protect **AWS and GCP** workloads too", "**just-in-time VM access**", "**regulatory compliance** dashboard" → **Microsoft Defender for Cloud**
:::

::: danger EXAM TRAP: Defender for Cloud vs Azure Advisor vs Conditional Access
- **Azure Advisor** also has a *security* category, but it **shows the recommendations from Defender for Cloud**. "Secure score", "threat protection", "multicloud" → **Defender for Cloud**.
- Defender for Cloud **recommends** "enable MFA". **Enforcing** MFA is done with **Conditional Access** (or security defaults) in **Entra ID**.
:::

::: danger EXAM TRAP: "Defender for Cloud only protects Azure resources"
**No.** It's **hybrid and multicloud**: on-premises (through **Azure Arc**), **AWS** and **GCP**.
:::

## Quick self-check

1. A legacy app on an Azure VM needs Kerberos and LDAP; you don't want to manage domain controllers. → *Microsoft Entra Domain Services*
2. Password + security question: is that MFA? → *No. Both are "something you know".*
3. Name the three passwordless options. → *Windows Hello for Business, Microsoft Authenticator app, FIDO2 security keys*
4. Require MFA only when users sign in from outside the office. → *Conditional Access*
5. Let a user manage VMs but not grant access to others. → *Contributor (or Virtual Machine Contributor)*
6. Zero Trust principles? → *Verify explicitly, use least privilege access, assume breach*
7. Which defense-in-depth layer does DDoS protection belong to? → *Perimeter*
8. Where can you see a secure score for Azure + AWS resources? → *Microsoft Defender for Cloud*
9. Consumers must sign up to your retail app with Google accounts. → *Microsoft Entra External ID (formerly Azure AD B2C)*
10. Rank: password + SMS, FIDO2 key, password only, password + Authenticator code. → *Password only (bad) < + SMS (good) < + Authenticator/OATH (better) < FIDO2 (best)*
11. Who creates the seed of a **software** OATH token? Of a hardware one? → *Microsoft Entra ID / pre-programmed by the vendor*
12. In FIDO2, which key does Entra ID store? → *Only the public key. The private key never leaves the security key*
13. You acquired a company and both tenants must keep existing, with users automatically provisioned across them. → *Microsoft Entra multitenant organization (cross-tenant synchronization)*
14. Open RDP on a VM only for 3 hours when an admin requests it. → *Just-in-time (JIT) VM access in Defender for Cloud*
15. What are the RBAC "layers" called? → *Scopes: management group, subscription, resource group, resource*
16. Employees must sign in to Microsoft 365 with the username and password from the company's on-prem Active Directory. → *Microsoft Entra Connect*
17. A user passes the Conditional Access MFA prompt but only has **Reader**. Can they delete a VM? → *No. Conditional Access lets you in; RBAC decides what you can do*
18. Where should a web app's database connection string be stored instead of its config file? → *Azure Key Vault*

Want more? Head to the [Drill](/exam/drill?topic=security).

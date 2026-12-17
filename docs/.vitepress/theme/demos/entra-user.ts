import type { Demo } from './types'

const ID = '/notes/2-architecture-services/identity-security'

const demo: Demo = {
  id: 'entra-user',
  title: 'Create new user',
  breadcrumb: ['Microsoft Entra admin center', 'Users', 'All users', 'Create new user'],
  intro: 'This mirrors the "Create new user" wizard in Microsoft Entra ID (also reachable from the Azure portal). Fields marked 🎓 are linked to an exam concept: click them.',
  createLabel: 'Create',
  deployNote: 'Saved in your Microsoft Entra tenant. No subscription, no resource group, no region.',
  tabs: [
    {
      name: 'Basics',
      intro: 'Create a new internal user in your organization.',
      sections: [
        {
          title: 'Identity',
          fields: [
            {
              label: 'User principal name', value: 'lisa @ contoso.onmicrosoft.com', kind: 'text',
              exam: { text: 'The user\'s **sign-in name**. The part after **@** is a domain of your **tenant**: the dedicated instance of **Microsoft Entra ID** for your organization. Entra ID is a **global cloud identity service**, so a user doesn\'t live in a **region**, **subscription** or **resource group**.', link: `${ID}#microsoft-entra-id`, linkText: 'Microsoft Entra ID' },
            },
            { label: 'Mail nickname', value: 'lisa', kind: 'text', help: 'Derive from user principal name' },
            { label: 'Display name', value: 'Lisa de Vries', kind: 'text' },
            {
              label: 'Password', value: '••••••••••••', kind: 'text', help: 'Auto-generate password',
              exam: { text: 'A password alone is "something you know": the **weakest** option on Microsoft\'s ladder. Entra ID adds **self-service password reset (SSPR)**, a **banned-password list** and **smart lockout**, and you should add **MFA** or go **passwordless**.', link: `${ID}#how-strong-is-each-method`, linkText: 'Bad → good → better → best' },
            },
            {
              label: 'Account enabled', value: '', kind: 'check', checked: true,
              exam: { text: 'Untick this when someone leaves. Thanks to **SSO**, disabling **one** account removes their access to **every** connected app at once.', link: `${ID}#single-sign-on-sso`, linkText: 'SSO' },
            },
          ],
        },
      ],
    },
    {
      name: 'Properties',
      sections: [
        {
          title: 'Identity',
          fields: [
            { label: 'First name', value: 'Lisa', kind: 'text' },
            { label: 'Last name', value: 'de Vries', kind: 'text' },
            {
              label: 'User type', value: 'Member', kind: 'select', options: ['Member', 'Guest'],
              exam: { text: '**Member** = an employee of your organization. **Guest** = someone from **outside** who signs in with **their own** identity: that\'s **B2B collaboration**. (You normally create guests with **Invite external user** instead.)', link: `${ID}#external-identities`, linkText: 'External identities' },
            },
          ],
        },
        {
          title: 'Job information',
          fields: [
            { label: 'Job title', value: 'Cloud engineer', kind: 'text' },
            {
              label: 'Department', value: 'IT', kind: 'text',
              exam: { text: 'Attributes like **Department** can drive **dynamic groups** ("everyone with department = IT") and are **signals** that Conditional Access policies can target through those groups.', link: `${ID}#microsoft-entra-conditional-access`, linkText: 'Conditional Access' },
            },
          ],
        },
        {
          title: 'Settings',
          fields: [
            { label: 'Usage location', value: 'Netherlands', kind: 'select', help: 'Required before you can assign licenses (for example Microsoft Entra ID P1) to the user.' },
          ],
        },
      ],
    },
    {
      name: 'Assignments',
      sections: [
        {
          title: 'Assignments',
          fields: [
            {
              label: '+ Add group', value: 'Cloud-Engineers', kind: 'info',
              exam: { text: 'Best practice: give access to **groups**, not to individual users. Assign an Azure RBAC role or a Conditional Access policy to the group once, and every member gets it.', link: `${ID}#azure-role-based-access-control-rbac`, linkText: 'RBAC' },
            },
            {
              label: '+ Add role', value: 'No roles assigned', kind: 'info',
              exam: { text: 'These are **Microsoft Entra roles** (Global Administrator, User Administrator, …): they manage **users, groups and licenses**. They are **not** Azure RBAC roles like Owner or Contributor, which you assign on Azure resources through **Access control (IAM)**.', link: `${ID}#azure-roles-vs-microsoft-entra-roles`, linkText: 'Entra roles vs Azure roles' },
            },
          ],
        },
      ],
    },
    {
      name: 'Review + create',
      sections: [
        {
          title: 'Review',
          fields: [
            { label: 'Basics', value: 'lisa@contoso.onmicrosoft.com · Lisa de Vries · Account enabled', kind: 'info' },
            { label: 'Properties', value: 'Member · Cloud engineer · IT · Netherlands', kind: 'info' },
            { label: 'Assignments', value: 'Group: Cloud-Engineers', kind: 'info' },
          ],
        },
      ],
    },
  ],
  result: {
    icon: '👤',
    title: 'User "Lisa de Vries" created',
    text: 'Lisa can now **authenticate**: sign in to Microsoft 365, the My Apps portal and the Azure portal. But in the Azure portal she **sees no resources at all**. Authentication only proves **who** she is. **Authorization** to Azure resources comes from an **Azure RBAC role assignment** (for example **Reader** on a resource group) via *Access control (IAM)*.',
  },
}

export default demo

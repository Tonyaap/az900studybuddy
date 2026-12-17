import type { Demo } from './types'

const ID = '/notes/2-architecture-services/identity-security'

const demo: Demo = {
  id: 'conditional-access',
  title: 'New Conditional Access policy',
  breadcrumb: ['Microsoft Entra admin center', 'Protection', 'Conditional Access', 'Policies', 'New policy'],
  intro: 'A Conditional Access policy is an if-then statement: IF these signals match, THEN enforce this decision. Fields marked 🎓 map to the Signals → Verify → Apps and data picture in your notes.',
  createLabel: 'Create',
  deployNote: 'Saved as a tenant-wide policy in Microsoft Entra ID (requires Microsoft Entra ID P1).',
  tabs: [
    {
      name: 'New policy',
      sections: [
        {
          title: 'Name',
          fields: [
            { label: 'Name', value: 'Require MFA outside the office', kind: 'text' },
          ],
        },
        {
          title: 'Assignments (the IF: signals)',
          fields: [
            {
              label: 'Users', value: 'All users · Exclude: emergency access accounts', kind: 'select',
              options: ['None', 'All users', 'Select users and groups'],
              help: 'Always exclude at least one emergency ("break-glass") account so you can\'t lock everybody out.',
              exam: { text: 'Signal **1: user** (who is signing in: a user, group or role). Example exam scenario: "require MFA **for administrators** only" → select the admin roles here.', link: `${ID}#microsoft-entra-conditional-access`, linkText: 'Signals' },
            },
            {
              label: 'Target resources', value: 'All resources (formerly "All cloud apps")', kind: 'select',
              options: ['All resources (formerly "All cloud apps")', 'Select resources'],
              exam: { text: 'Signal **2: application** (which app is being opened). You could target only the **Azure portal**, or only **Microsoft 365**.', link: `${ID}#microsoft-entra-conditional-access`, linkText: 'Signals' },
            },
            {
              label: 'Network (locations)', value: 'Include: Any network or location · Exclude: All trusted networks and locations', kind: 'info',
              help: 'In older versions of the portal this is under Conditions › Locations.',
              exam: { text: 'Signal **3: location** (IP address / country). Excluding the **trusted office network** is what makes this policy "**MFA only outside the office**". A Block policy for **selected countries** works the same way.', link: `${ID}#microsoft-entra-conditional-access`, linkText: 'Signals' },
            },
            {
              label: 'Conditions', value: '0 conditions selected', kind: 'info',
              help: 'User risk · Sign-in risk · Device platforms · Client apps · Filter for devices',
              exam: { text: 'Signals **4 and 5: device** (platform, compliance) and **real-time risk** ("this sign-in looks like a leaked password"). Risk-based conditions need **Microsoft Entra ID P2** (Identity Protection).', link: `${ID}#microsoft-entra-conditional-access`, linkText: 'Signals' },
            },
          ],
        },
        {
          title: 'Access controls (the THEN: decision)',
          fields: [
            {
              label: 'Grant', value: 'Grant access', kind: 'radio', options: ['Block access', 'Grant access'],
              exam: { text: 'This is the **"verify every access attempt"** column: **block** access, or **grant** access **with requirements** that the user must meet first (the checkboxes below: MFA, a compliant device, …).', link: `${ID}#microsoft-entra-conditional-access`, linkText: 'Decisions' },
            },
            { label: 'Require multifactor authentication', value: '', kind: 'check', checked: true,
              exam: { text: 'The classic exam answer: "**require MFA** when users sign in **from outside the corporate network**" = **Conditional Access**, not RBAC and not Azure Policy.', link: `${ID}#microsoft-entra-conditional-access`, linkText: 'Conditional Access vs RBAC' } },
            { label: 'Require device to be marked as compliant', value: '', kind: 'check', checked: false, help: 'Compliance is reported by Microsoft Intune.' },
            { label: 'Require Microsoft Entra hybrid joined device', value: '', kind: 'check', checked: false },
            { label: 'Require approved client app', value: '', kind: 'check', checked: false },
            { label: 'For multiple controls', value: 'Require all the selected controls', kind: 'radio', options: ['Require all the selected controls', 'Require one of the selected controls'] },
            { label: 'Session', value: '0 controls selected', kind: 'info', help: 'Sign-in frequency · Persistent browser session · …' },
          ],
        },
        {
          title: 'Enable policy',
          fields: [
            {
              label: 'Enable policy', value: 'Report-only', kind: 'radio', options: ['Report-only', 'On', 'Off'],
              exam: { text: '**Report-only** evaluates the policy and **logs** what it *would* have done, without enforcing it. A safe way to test a policy before switching it **On**.', link: `${ID}#microsoft-entra-conditional-access`, linkText: 'Conditional Access' },
            },
          ],
        },
      ],
    },
  ],
  result: {
    icon: '🛡️',
    title: 'Policy "Require MFA outside the office" created',
    text: 'What happens now, at every sign-in:\n• Lisa at the **office** (trusted network) → excluded → **access granted**.\n• Lisa **at home** → policy applies → **MFA prompt** → access granted after MFA.\n• Policy switched to **Block** for a country → sign-in **blocked**.\nSignals → decision → enforcement, on **every** access attempt: that\'s **verify explicitly** from **Zero Trust**.',
  },
}

export default demo

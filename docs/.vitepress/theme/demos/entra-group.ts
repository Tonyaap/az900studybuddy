import type { Demo } from './types'

const ID = '/notes/2-architecture-services/identity-security'

const demo: Demo = {
  id: 'entra-group',
  title: 'New Group',
  breadcrumb: ['Microsoft Entra admin center', 'Groups', 'All groups', 'New Group'],
  intro: 'Groups make access manageable: assign permissions to the group, not to 200 individual users.',
  createLabel: 'Create',
  deployNote: 'Saved in your Microsoft Entra tenant.',
  tabs: [
    {
      name: 'New Group',
      sections: [
        {
          title: 'Group',
          fields: [
            {
              label: 'Group type', value: 'Security', kind: 'select', options: ['Security', 'Microsoft 365'],
              exam: { text: '**Security** groups are used to grant access: **Azure RBAC role assignments**, Conditional Access policies, app access. **Microsoft 365** groups add a shared mailbox, calendar and files for collaboration.', link: `${ID}#azure-role-based-access-control-rbac`, linkText: 'RBAC' },
            },
            { label: 'Group name', value: 'Cloud-Engineers', kind: 'text' },
            { label: 'Group description', value: 'Engineers who manage the production subscription', kind: 'text' },
            { label: 'Microsoft Entra roles can be assigned to the group', value: 'No', kind: 'radio', options: ['Yes', 'No'] },
            {
              label: 'Membership type', value: 'Assigned', kind: 'select', options: ['Assigned', 'Dynamic User', 'Dynamic Device'],
              help: 'Dynamic membership requires a Microsoft Entra ID P1 license.',
              exam: { text: '**Assigned** = you add members by hand. **Dynamic** = a **rule** adds and removes members automatically (for example `user.department -eq "IT"`). A new IT hire gets the right access on day one, and loses it when they change department: **least privilege** without manual work.', link: `${ID}#zero-trust`, linkText: 'Least privilege' },
            },
            { label: 'Owners', value: 'No owners selected', kind: 'info' },
            { label: 'Members', value: '1 member selected (Lisa de Vries)', kind: 'info' },
          ],
        },
      ],
    },
  ],
  result: {
    icon: '👥',
    title: 'Group "Cloud-Engineers" created',
    text: 'Next step in the Azure portal: open a **resource group**, go to **Access control (IAM) → Add role assignment** and give **Cloud-Engineers** the **Contributor** role there. That one assignment = **who** (the group) + **what** (Contributor) + **where** (the resource-group **scope**), and it is **inherited** by every resource inside.',
  },
}

export default demo

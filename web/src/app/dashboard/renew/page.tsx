import { getMemberPortalData } from '@/lib/member-data';
import { MemberShell } from '@/components/MemberShell';
import { UpiPaymentPanel } from '@/components/UpiPaymentPanel';

export default async function MemberRenewPage({
  searchParams,
}: {
  searchParams: Promise<{ pkg?: string }>;
}) {
  const { pkg } = await searchParams;
  const { profile, subscription, packages, settings } = await getMemberPortalData();

  return (
    <MemberShell profile={profile} settings={settings} title="Packages & UPI Renewal">
      <UpiPaymentPanel
        packages={packages}
        settings={settings}
        userId={profile.id}
        defaultPackageId={pkg || subscription?.package_id}
      />
    </MemberShell>
  );
}

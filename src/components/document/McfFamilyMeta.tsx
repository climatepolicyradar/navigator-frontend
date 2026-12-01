import { getDocumentTypeLabel } from "@/bff/methods/getDocumentTypeLabel";
import { PageLink } from "@/components/atoms/pageLink/PageLink";
import { Geographies } from "@/components/molecules/geographies/Geographies";
import { getSumUSD } from "@/helpers/getSumUSD";
import { isProject, TGraphDocument, TPrincipalDocument } from "@/types";
import { labelValues } from "@/utils/labels/labelValues";

interface MetadataItemProps {
  label: string;
  values: string | string[];
}

type TProps = {
  document: TPrincipalDocument;
};

type TMetadataItem = {
  label: string;
  values: string[];
};

interface MultipleValuesContentProps {
  label: string;
  values: string[];
}

const MultipleValuesContentComponent = ({ label, values }: MultipleValuesContentProps) => {
  return (
    <>
      <div className="flex row items-center">
        <span className="text-sm font-bold px-1">
          <strong>{label}</strong>
        </span>
      </div>
      {values.map((item, index) => (
        <div key={item} className="flex items-center">
          <span key={item} className="text-sm">
            {item}
          </span>
          {index !== values.length - 1 && <span>,</span>}
        </div>
      ))}
    </>
  );
};

const MetadataItem = ({ label, values }: MetadataItemProps) => {
  const isUrl = label === "Source";

  const getValueContent = () => {
    if (isUrl && typeof values === "string") {
      return (
        <PageLink
          external
          href={values}
          className="pl-1 text-sm text-text-brand underline underline-offset-2 decoration-slate-300 hocus:decoration-text-brand"
        >
          Visit project page
        </PageLink>
      );
    } else {
      return <span className="pl-1 text-sm">{values}</span>;
    }
  };

  if (Array.isArray(values)) {
    return <MultipleValuesContentComponent values={values} label={label} />;
  }

  return (
    <div className="flex items-center row">
      <div className="pl-1">
        <span className="text-sm font-bold">
          <strong>{label}</strong>
        </span>
        {getValueContent()}
      </div>
    </div>
  );
};

const approvalYear = (family: TGraphDocument): string | null => {
  const approval = family.events.find((event) => ["approved", "project approved", "published"].includes(event.value.toLowerCase()));
  return approval?.timestamp ? String(new Date(approval.timestamp).getUTCFullYear()) : null;
};

const getMetadataItems = (family: TGraphDocument, documentType: string | null): TMetadataItem[] => {
  const project = isProject(family) ? family.attributes : null;
  const year = approvalYear(family);
  const fund = getDocumentTypeLabel(family.labels);

  const items: TMetadataItem[] = [
    { label: "Approval FY", values: year ? [year] : [] },
    { label: "Implementing Agencies", values: labelValues(family, "implementing_agency") },
    { label: "Sector", values: labelValues(family, "sector") },
    { label: "Theme", values: labelValues(family, "theme") },
    { label: "Focal Area", values: labelValues(family, "focal_area") },
    { label: "Results areas", values: labelValues(family, "result_area") },
    { label: "Status", values: labelValues(family, "project_status") },
    { label: "Source", values: project?.url ? [project.url] : [] },
    { label: "Fund Spend", values: project?.fund_spend_usd ? [getSumUSD([String(project.fund_spend_usd)])] : [] },
    { label: "Co-financing", values: project?.co_financing_usd ? [getSumUSD([String(project.co_financing_usd)])] : [] },
    { label: "Category", values: ["Projects"] },
    { label: "Type", values: documentType ? [documentType] : [] },
    { label: "Fund", values: fund ? [fund] : [] },
  ];
  return items.filter((item) => item.values.length > 0);
};

export const McfFamilyMeta = ({ document }: TProps) => {
  const [family] = document.parents;
  const documentType = document.labels.find((label) => label.type === "entity_type")?.value ?? null;
  const geographies = family.labels.filter((label) => label.relationship === "geography" && label.type !== "region");
  const items = getMetadataItems(family, documentType);

  return (
    <div className="w-full bg-white py-4 flex flex-col gap-2">
      <div className="flex flex-wrap gap-1">
        <div className="flex items-center row pl-1 text-sm">
          <strong>Geographies</strong>
          <Geographies geographyLabels={geographies} className="pl-1" />
        </div>
      </div>
      {items.map((item) => (
        <div className="flex flex-wrap gap-1" key={item.label}>
          <MetadataItem label={item.label} values={item.values.length > 1 ? item.values : item.values[0]} />
        </div>
      ))}
    </div>
  );
};

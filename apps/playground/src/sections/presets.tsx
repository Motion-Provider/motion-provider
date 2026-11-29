import {
  NavigationCard,
  navigationCardGrid,
} from "@/components/navigation-card";
import { TEMPLATES, type Template } from "../constants/templates.data";

export function Presets({
  current,
  onPick,
}: {
  current?: string;
  onPick: (template: Template) => void;
}) {
  return (
    <div className={navigationCardGrid}>
      {TEMPLATES.map((template) => (
        <NavigationCard
          key={template.id}
          title={template.name}
          description={template.description}
          image={`/presets/${template.id}.webp`}
          current={current === template.id}
          label={current === template.id ? "Already In Use" : "Use preset"}
          action={{ onPress: () => onPick(template) }}
        />
      ))}
    </div>
  );
}

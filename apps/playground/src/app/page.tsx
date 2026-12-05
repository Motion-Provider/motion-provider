import { PlaygroundJsonLd } from "@/components/playground-json-ld";
import { pageMetadata, SEO } from "@/constants/seo.config";
import {
  STARTER,
  templateHtml,
  templateProject,
} from "../constants/templates.data";
import { Playground } from "../features/playground";
import { readMarkup } from "../lib/markup";

export const metadata = pageMetadata("/", SEO.title, SEO.description);

export default function Home() {
  const markup = readMarkup(templateHtml(STARTER));

  return (
    <>
      <PlaygroundJsonLd
        path="/"
        title={SEO.title}
        description={SEO.description}
      />
      <Playground
        initialMarkup={markup}
        starter={templateProject(STARTER, markup)}
      />
    </>
  );
}

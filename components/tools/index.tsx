import type { ReactElement } from "react";
import { WordCounter } from "./WordCounter";
import { CaseConverter } from "./CaseConverter";
import { SlugGenerator } from "./SlugGenerator";
import { MetaChecker } from "./MetaChecker";
import { KeywordDensity } from "./KeywordDensity";
import { UtmBuilder } from "./UtmBuilder";
import { QrGenerator } from "./QrGenerator";
import { HashtagGenerator } from "./HashtagGenerator";

/** Connects a tool's slug (see lib/tools/registry.ts) to the component that runs it. */
export function renderTool(slug: string): ReactElement | null {
  switch (slug) {
    case "word-counter": return <WordCounter slug={slug} mode="word" />;
    case "character-counter": return <WordCounter slug={slug} mode="character" />;
    case "text-case-converter": return <CaseConverter slug={slug} />;
    case "slug-generator": return <SlugGenerator slug={slug} />;
    case "meta-title-checker": return <MetaChecker slug={slug} mode="title" />;
    case "meta-description-checker": return <MetaChecker slug={slug} mode="description" />;
    case "keyword-density-checker": return <KeywordDensity slug={slug} />;
    case "utm-link-builder": return <UtmBuilder slug={slug} />;
    case "qr-code-generator": return <QrGenerator slug={slug} />;
    case "hashtag-generator": return <HashtagGenerator slug={slug} />;
    default: return null;
  }
}

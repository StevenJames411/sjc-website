// Puck (visual page builder) block catalog for the /about pilot. Each block REUSES the
// site's own look: the same color vars, type scale, and the global `.btn-cta` button — so
// what Steven drags onto the canvas matches the live site. No "use client" here: this module
// is imported by BOTH the client editor (app/about/edit) and the server <Render> on the
// public /about page, so it must stay framework-neutral (types only from @measured/puck).
import type { ComponentConfig, Config, Data, Slot } from "@measured/puck";
import CtaButton from "@/components/CtaButton";
import RichText from "@/components/puck/RichText";
import SizeStepper from "@/components/puck/SizeStepper";
import ColorField from "@/components/puck/ColorField";
import type { DesignBoxGroup } from "@/lib/designHtml";
import DesignTextField from "@/components/puck/DesignTextField";
import DesignSectionLive from "@/components/puck/DesignSectionLive";
import FormPicker from "@/components/puck/FormPicker";
import FormLink from "@/components/puck/FormLink";
import ImageUpload from "@/components/puck/ImageUpload";
import TokenText from "@/components/puck/TokenText";
import NavView from "@/components/NavView";
import FooterView from "@/components/FooterView";
import Card, { CARD_DEFAULTS } from "@/components/blocks/Card";
import CheckList, { CHECKLIST_DEFAULTS } from "@/components/blocks/CheckList";
import CalEmbed from "@/components/blocks/CalEmbed";
import ConsentLine from "@/components/ConsentLine";
import { TALKING_HERO_DEFAULTS, type TalkingHeroProps } from "@/components/blocks/TalkingHero";
import TalkingHeroSwitch from "@/components/blocks/TalkingHeroSwitch";
import { HERO_LAYOUT_DEFAULTS } from "@/components/blocks/talkingHeroLayout";
import { calLinkFrom } from "@/lib/calLink";

// ⛔ Cal's auto-resize embed is PARKED behind this flag — see the note at the Booking render.
// Typed `boolean`, not `false`, so the branch still type-checks while it is off.
const CAL_EMBED_ENABLED: boolean = true;
import ChainStrip, { CHAINSTRIP_DEFAULTS } from "@/components/blocks/ChainStrip";
import SelfCheck, { SELFCHECK_DEFAULTS } from "@/components/blocks/SelfCheck";
import Stats, { STATS_DEFAULTS, type StatItem } from "@/components/blocks/Stats";
import PriceBox, { PRICEBOX_DEFAULTS } from "@/components/blocks/PriceBox";
import LeadForm, { LEADFORM_DEFAULTS } from "@/components/blocks/LeadForm";
import HeroImage, { HERO_IMAGE_DEFAULTS } from "@/components/blocks/HeroImage";
import DesignSection, {
  DESIGNSECTION_DEFAULTS,
  BAND_STYLES,
  type DesignText,
  type DesignImage,
  type DesignLink,
} from "@/components/blocks/DesignSection";
import Icon, { ICON_OPTIONS } from "@/components/blocks/Icon";
import { resolveColor, resolveColorOr } from "@/lib/brandColor";
import { telLink } from "@/lib/businessTokens";

type Align = "left" | "center" | "right";

// The props each block carries. Puck uses this to type the field editors AND the render
// functions (so `content` below is handed back as a render component for the nested slot).
type Props = {
  Section: {
    background: string; maxWidth: string; paddingTop: number; paddingBottom: number; decor: string; grid: string; gradientTo: string; gradientAngle: number;
    /** Blank = no photo, band renders byte-identical to every Section saved before this shipped. */
    bgImage: string;
    /** 0–90, darkening scrim so text over the photo stays readable. See the render for why it defaults on. */
    bgOverlay: number;
    /** Reuses the Image block's exact 9-position vocabulary — one "what stays in view" language across the builder. */
    bgFocus: string;
    content: Slot;
  };
  /** One section of a bought design, kept verbatim. Words, photos and vertical spacing editable. */
  DesignSection: {
    /**
     * Which compiled stylesheet this section needs (lib/siteKeys:designSheet).
     *
     * ⚠️ IT HAS TO BE DECLARED HERE OR PUCK DOES NOT HAND IT TO THE COMPONENT. It was on the
     * component's own prop type and stamped correctly in the data, and the page still rendered
     * `class="sjc-design"` with no per-sheet class — because a prop Puck's Props map doesn't know
     * about never reaches the render. Harmless for a backfilled sheet, which is scoped under the
     * shared class; fatal for a NEW import, which compiles scoped to `.sjc-design-<id>` and would
     * have rendered completely unstyled.
     */
    sheet: string;
    sticky: boolean;
    html: string;
    text: DesignText[];
    images: DesignImage[];
    links: DesignLink[];
    boxes: DesignBoxGroup[];
    paddingTop: number | null;
    paddingBottom: number | null;
    columns: number | null;
    splitAfter: number | null;
    flip: boolean;
    background: string;
    foreground: string;
    /** A whole band in one choice — see BAND_STYLES in components/blocks/DesignSection. */
    band: string;
    hasForm: boolean;
    calLink: string;
    useRealForm: boolean;
    formFields: { label: string; inputType: string }[];
    /** A LIVE link to a library form — see the note on DesignSectionProps.formId. */
    formId: string;
    formButton: string;
    successHeading: string;
    successBody: string;
  };
  // Generic, page-agnostic building blocks — compose these instead of hand-coding a section.
  Card: { badge: string; eyebrow: string; heading: string; body: string; icon: string; iconColor: string; badgeColor: string; badgePosition: string; centered: boolean; layout: string; bare: boolean; eyebrowSize: number; eyebrowColor: string; headingSize: number; headingColor: string; bodySize: number; bodyColor: string; eyebrowBold: boolean; headingBold: boolean; bodyBold: boolean; eyebrowCaps: boolean; surface: string; surfaceColor: string; surfaceOpacity: number; borderColor: string; hoverBorderColor: string; shadowColor: string; hoverLift: boolean; radius: number };
  /** THE TALKING HERO (2026-09-11): the page's hero is a live conversation with Steven's twin over his room. */
  TalkingHero: TalkingHeroProps;
  HeroImage: {
    src: string; alt: string; height: number; tilt: number; glow: string; frame: string;
    radius: number; badgeTitle: string; badgeBody: string; pillText: string; pillColor: string;
    spaceAbove: number; spaceBelow: number;
  };
  CheckList: { dotColor: string; textColor: string; rows: { heading: string; body: string }[] };
  ChainStrip: { color: string; onDark: boolean; nodes: { k: string; note: string; mine: boolean }[] };
  SelfCheck: { color: string; onDark: boolean; summaryNone: string; summaryOne: string; summaryMany: string; summaryTail: string;
    questions: { q: string; verdict: string; options: { label: string; bad: boolean }[] }[] };
  Stats: { items: StatItem[]; valueColor: string; labelColor: string; valueSize: number; align: "left" | "center" };
  PriceBox: {
    topAmount: string;
    topNote: string;
    bottomAmount: string;
    bottomSuffix: string;
    bottomNote: string;
    footnote: string;
    onDark: boolean;
    background: string;
    textColor: string;
    priceSize: number;
  };
  LeadForm: {
    source: string;
    /** Write-only. Holds a form id for one beat while resolveData copies it in, then clears. */
    preset: string;
    /** A LIVE link to a library form. Set = the library owns the questions; blank = this block does. */
    formId: string;
    fields: { label: string; inputType: string; fieldId?: string; required?: boolean }[];
    buttonLabel: string;
    note: string;
    successHeading: string;
    successBody: string;
    buttonColor: string;
    inColumn: boolean;
    theme: string;
    background: string;
    paddingTop: number;
    paddingBottom: number;
    /** @deprecated superseded by paddingTop/paddingBottom; still read so saved blocks don't jump. */
    bandPadding?: number;
    heading: string;
    subheading: string;
    headingColor: string;
    anchor: string;
  };
  Spacer: { height: number };
  SystemStrip: { current: string; intro: string; onDark: boolean; spaceAbove: number; spaceBelow: number };
  Divider: { color: string; thickness: number; spacing: number };
  Booking: { src: string; title: string; subtitle: string; spaceAbove: number; spaceBelow: number; height: number; width: string; anchor: string };
  Columns: { columns: number; gap: number; ratio: string; align: string; mobileOrder: string; col1: Slot; col2: Slot; col3: Slot; col4: Slot };
  Heading: { text: string; fontSize: number; spaceAbove: number; spaceBelow: number; align: Align; color: string; underline: string; highlight: string; highlightColor: string; highlightFade: string; anchor: string };
  Text: { text: string; fontSize: number; spaceAbove: number; spaceBelow: number; align: Align; color: string; pill: string; pillBorder: string; icon: string; iconColor: string };
  Button: { title: string; subtitle: string; href: string; newTab: boolean; variant: string; shape: string; color: string; icon: string; align: Align; fullWidth: boolean; size: string; labelColor: string };
  Video: { src: string; caption: string; poster: string; width: string; aspect: string; autoplay: boolean; loop: boolean; muted: boolean };
  Image: { src: string; alt: string; caption: string; captionColor: string; maxWidth: number; rounded: string; align: Align; spaceAbove: number; spaceBelow: number; linkUrl: string; openInNewTab: string; shape: string; zoom: number; focus: string };
  Conversation: { caption: string; captionColor: string; chloeLabel: string; leadLabel: string; messages: { from: string; text: string }[] };
  StaffRoster: { businessName: string; rows: { name: string; email: string; role: string; isAI: boolean }[] };
  SiteFooter: { blurb: string; links: { label: string; target: string; newTab?: boolean }[]; groups: { heading: string; links: { label: string; target: string; note?: string; newTab?: boolean }[] }[]; phone: string; phoneDisplay: string; email: string; privacyUrl: string; tosUrl: string; copyright: string; background: string; foreground: string; brandName: string; showLogo: boolean; brandStyle: string; brandLine2: string; brandLine2Color: string; brandAccentWord: string; brandAccentColor: string; buttonStyle: string; contactLayout: string; paddingTop: number; paddingBottom: number; legalGap: number; iconCall: string; iconText: string; iconEmail: string; bookHref: string; bookLabel: string; bookIcon: string; contactWidth: number; buttonWidthMobile: number; mirrorHeaderLinks: boolean };
  PhoneLink: { label: string; tel: string };
  // Hero — now a props-driven block (text editable via fields). The rest below are still
  // "wrapped" as-is; they get the same treatment section by section.
  // The site navigation — fully editable in the builder (edit at /edit/nav, renders site-wide).
  SiteHeader: {
    brandName: string;
    brandHref: string;
    brandSize: number;
    tagline: string;
    taglineColor: string;
    taglineSize: number;
    links: { label: string; target: string; fontSize: number; color: string; newTab: boolean; note: string; group: string }[];
    ctaLabel: string;
    ctaHref: string;
    ctaNewTab: boolean;
    background: string;
    foreground: string;
    showLogo: boolean;
    ctaColor: string;
    brandIcon: string;
    brandIconColor: string;
    menuMode: string;
    menuPhone: string;
    menuPhoneDisplay: string;
    menuEmail: string;
    ctaIcon: string;
    menuIconCall: string;
    menuIconText: string;
    menuIconEmail: string;
    menuButtonWidthMobile: number;
    brandStyle: string;
    brandLine2: string;
    brandLine2Color: string;
    brandAccentWord: string;
    brandAccentColor: string;
    bandGrid: string;
  };
  // Intake-form building blocks (the /apply page). FormStep = one screen (a slot holding
  // FormQuestion blocks). The live /apply wizard reads this data and renders itself — these
  // renders are the in-editor preview only.
  FormStep: { title: string; content: Slot };
  FormQuestion: { label: string; questionType: string; options: { text: string }[]; required: boolean };
};

// The generic blocks declare optional props in their own components (so they're usable outside
// the builder); Puck wants them all present. These aliases keep the defaults honestly typed.
type CardBlock = Props["Card"];
type CheckListBlock = Props["CheckList"];
type ChainStripBlock = Props["ChainStrip"];
type SelfCheckBlock = Props["SelfCheck"];
type PriceBoxBlock = Props["PriceBox"];
type LeadFormBlock = Props["LeadForm"];

const ALIGN_FIELD = {
  type: "radio" as const,
  options: [
    { label: "Left", value: "left" },
    { label: "Centre", value: "center" },
    { label: "Right", value: "right" },
  ],
};


// The band a section sits on. Roles, not hexes — and note "SJC navy" is gone: a band named after
// one company can't be the option a client's site picks, and it stopped being true the day the
// palette moved anyway.
// ── ONE COLOUR CONTROL, EVERYWHERE ───────────────────────────────────────────────────────────
//
// ⛔ THERE USED TO BE FOUR. The swatch grid (41 fields), a four-item select (6), a four-item
// select storing LITERAL HEXES (2), and three bespoke selects. Heading colour was the swatch grid
// and Text colour — the block directly beneath it — was a dropdown: same job, different control,
// and only one of them could be cleared.
//
// ⚠️ THE SELECTS WERE ALSO LYING. Six fields defaulted to a value that was not among their own
// options (`Divider.color: "line"`, `SiteHeader.taglineColor: "secondary"`, nav link
// `color: "white"`, and three blanks), so those boxes opened on nothing and could never be put
// back. ColorField has a real `none`, which fixes all six by existing.
//
// ⚠️ AND THE NAV ONES FROZE THE PALETTE. NAV_COLOR_FIELD stored `#ffffff` / `#22c55e` — exactly
// what the law thirty lines below forbids, because a literal hex is invisible to a re-skin.
//
// These names are kept so the ~50 call sites need no edit; only the widget behind them changed.
// ColorField's roles are a superset of every option these selects offered, so nothing is lost and
// a one-off hex becomes possible on fields that never had one.
const COLOR_CONTROL = {
  type: "custom" as const,
  render: ({ field, onChange, value }: { field?: { label?: string }; onChange: (v: string) => void; value: unknown }) => (
    <ColorField label={field?.label} value={value as string} onChange={onChange} />
  ),
};
const BG_FIELD = COLOR_CONTROL;

// The same pickers, for an IMPORTED section — plus the one option the native block cannot need:
// LEAVE IT ALONE.
//
// ⚠️ A BOUGHT DESIGN ARRIVES WITH ITS OWN PALETTE, in its own stylesheet. Without a blank default
// every band would be repainted to a brand role the instant the block rendered, which is not an
// edit anybody asked for. Blank means "keep the design's own", and it is the default.
const DESIGN_BG_FIELD = COLOR_CONTROL;

// A glow is an ACCENT, not a page band — offering the band colours here would only ever let you
// glow a photo the same colour as the page behind it, which is invisible.
// ── ONE SET OF LOOKS, FOR ANY BOX ────────────────────────────────────────────────────────────
// A photo frame, a button, a pill and a card are the same thing wearing different names: a box
// with a fill, corners, a band, a glow, and something that happens on hover. Defining the controls
// once and spreading them wherever they apply is what stops three near-identical panels drifting
// apart — and it means Steven learns ONE panel, not one per element type.
//
// ⚠️ Every one of these is blank by default. They land on top of a design that already looks
// finished; a default that isn't "leave it alone" repaints the page the moment the block renders.
const SURFACE_FIELDS = {
  fill: {
    type: "custom" as const,
    label: "Fill colour",
    render: ({ field, onChange, value }: { field?: { label?: string }; onChange: (v: string) => void; value: unknown }) => (
      <ColorField label={field?.label} value={value as string} onChange={onChange} />
    ),
  },
  fillOpacity: {
    type: "custom" as const,
    // Named for what it does, not for `opacity` — and it only dilutes the FILL, so the words on
    // top stay solid instead of looking disabled.
    label: "See-through % (100 = solid glass)",
    render: ({ onChange, value }: { onChange: (v: number | null) => void; value: unknown }) => (
      <SizeStepper label={"See-through % (100 = solid glass)"} value={value as number} onChange={onChange} fallback={100} step={5} min={0} unit="%" />
    ),
  },
  corners: {
    type: "custom" as const,
    label: "Corner rounding (− / +)",
    render: ({ onChange, value }: { onChange: (v: number | null) => void; value: unknown }) => (
      <SizeStepper label={"Corner rounding"} value={value as number} onChange={onChange} fallback={12} step={2} min={0} />
    ),
  },
  bandWidth: {
    type: "custom" as const,
    label: "Band around it — width (px)",
    render: ({ onChange, value }: { onChange: (v: number | null) => void; value: unknown }) => (
      <SizeStepper label={"Band around it — width"} value={value as number} onChange={onChange} fallback={2} step={1} min={0} />
    ),
  },
  bandColor: {
    type: "custom" as const,
    label: "Band colour",
    render: ({ field, onChange, value }: { field?: { label?: string }; onChange: (v: string) => void; value: unknown }) => (
      <ColorField label={field?.label} value={value as string} onChange={onChange} />
    ),
  },
  glowColor: {
    type: "custom" as const,
    label: "Glow colour",
    render: ({ field, onChange, value }: { field?: { label?: string }; onChange: (v: string) => void; value: unknown }) => (
      <ColorField label={field?.label} value={value as string} onChange={onChange} />
    ),
  },
  glowSize: {
    type: "custom" as const,
    label: "Glow size (px)",
    render: ({ onChange, value }: { onChange: (v: number | null) => void; value: unknown }) => (
      <SizeStepper label={"Glow size"} value={value as number} onChange={onChange} fallback={24} step={4} min={0} />
    ),
  },
  textColor: {
    type: "custom" as const,
    label: "Text colour",
    render: ({ field, onChange, value }: { field?: { label?: string }; onChange: (v: string) => void; value: unknown }) => (
      <ColorField label={field?.label} value={value as string} onChange={onChange} />
    ),
  },
  hoverFill: {
    type: "custom" as const,
    label: "Hover — fill colour",
    render: ({ field, onChange, value }: { field?: { label?: string }; onChange: (v: string) => void; value: unknown }) => (
      <ColorField label={field?.label} value={value as string} onChange={onChange} />
    ),
  },
  hoverText: {
    type: "custom" as const,
    label: "Hover — text colour",
    render: ({ field, onChange, value }: { field?: { label?: string }; onChange: (v: string) => void; value: unknown }) => (
      <ColorField label={field?.label} value={value as string} onChange={onChange} />
    ),
  },
  motion: {
    type: "radio" as const,
    label: "Motion",
    options: [
      { label: "Static", value: "" },
      { label: "Lift on hover", value: "lift" },
      { label: "Pulsing", value: "pulse" },
    ],
  },
};


// Per-block text color. Default ink; "White" is for blocks sitting on a dark Section band.
//
// ⚠️ ROLES, NOT HEXES. The swatch saves what a colour MEANS, so the brand screen drives it. These
// were literal hexes, which froze every pick onto the page the moment it was made — no palette
// change could reach it afterwards. Pages already holding the hexes still render exactly as
// before (resolveColor passes an unrecognised value straight through) and convert via
// /api/admin/reskin.
const COLOR_FIELD = COLOR_CONTROL;

// Text colour for an IMPORTED section — same options, plus "keep the design's own" as default.
// Pairs with DESIGN_BG_FIELD: changing a band's background without being able to change its text
// is what turns a dark band flipped to White into white-on-white.
const DESIGN_FG_FIELD = COLOR_CONTROL;

// Where a link opens. Same tab for anything on this site; new tab for anywhere off it, so a
// visitor sent to an outside page (Skool, YouTube) still has the site sitting behind them.
const OPENS_IN_FIELD = {
  type: "radio" as const,
  label: "Opens in",
  options: [
    { label: "Same tab", value: false },
    { label: "New tab", value: true },
  ],
};

// How wide the content inside a Section band runs. Narrow reads best for paragraphs; wide is
// for card rows that need the room. Default matches the original fixed max-w-3xl.
const WIDTH_FIELD = {
  type: "select" as const,
  options: [
    { label: "Narrow (reading width)", value: "48rem" },
    { label: "Medium", value: "56rem" },
    { label: "Wide (card rows)", value: "64rem" },
    { label: "Full", value: "80rem" },
    // ⛔ EDGE-TO-EDGE, WHICH THIS PRODUCT COULD NOT DO AT ALL. "Full" was 80rem — wide, but still a
    // centred column with a gutter either side. A hero photo band, a colour block or a map touching
    // both edges of the screen was simply not buildable, and it is a standard every mainstream
    // builder ships. The side padding goes with it: keeping `px-6` at full bleed leaves a 24px
    // stripe down each edge, which reads as a rendering bug rather than a choice.
    { label: "Edge to edge (full bleed)", value: "none" },
  ],
};

// Nav text colors (sit on the dark navy header band).
const NAV_COLOR_FIELD = COLOR_CONTROL;

// Single source of truth for the nav's starting content — used by BOTH the seed (so /edit/nav
// opens to it) AND Nav.tsx's fallback (so the live nav never renders blank if nothing's published).
export const NAV_DEFAULTS = {
  brandName: "Steven James Consulting",
  brandHref: "/",
  brandSize: 16,
  tagline: "Your Native AI Implementation Partner",
  taglineColor: "secondary",
  taglineSize: 18,
  links: [] as { label: string; target: string; fontSize: number; color: string; newTab: boolean; note: string; group: string }[],
  // ⚠️ "bar" — the shape every published nav already has. A new option must never restyle a
  // live site as a side effect of existing.
  menuMode: "bar",
  menuPhone: "",
  menuPhoneDisplay: "",
  menuEmail: "",
  ctaIcon: "",
  menuIconCall: "",
  menuIconText: "",
  menuIconEmail: "",
  menuButtonWidthMobile: 70,
  ctaLabel: "See How It Works",
  ctaHref: "/#at-work",
  ctaNewTab: false,
  // Blank/true = today's SJC look. A client build overrides these; nothing already saved has
  // them, so every existing nav renders exactly as before.
  background: "",
  foreground: "",
  showLogo: true,
  ctaColor: "",
  brandIcon: "",
  brandIconColor: "",
  // ⚠️ Same rule as menuMode above: blank is the shape every published nav already has. The
  // wordmark is opt-in per nav, so adding it here cannot restyle the live site.
  brandStyle: "",
  brandLine2: "",
  brandLine2Color: "",
  // ⚠️ Blank = one colour, which is every header already published.
  brandAccentWord: "",
  brandAccentColor: "",
  bandGrid: "",
};

// Single source of truth for the footer — used by the seed (so /edit/footer opens to it) AND
// Footer.tsx's fallback (so the live footer never renders blank if nothing's published).
export const FOOTER_DEFAULTS = {
  blurb:
    "Five businesses since 1986. Owner and tech lead in every one — now installing AI employees for the business owner, done for you, connected to the six systems that run the business.",
  links: [
    { label: "About Steven James — who I am & why listen", target: "/about" },
    { label: "FAQs", target: "/faqs" },
  ] as { label: string; target: string }[],
  // Blank on purpose — see the `groups` field. Nothing already published moves.
  groups: [] as { heading: string; links: { label: string; target: string }[] }[],
  phone: "+12108514906",
  phoneDisplay: "(210) 851-4906",
  email: "support@stevenjamesconsulting.com",
  privacyUrl: "/privacy",
  tosUrl: "/terms",
  copyright: "Tiger Digital Design LLC Parent Company · Steven James Consulting",
  background: "",
  foreground: "",
  brandName: "",
  showLogo: true,
  // ⚠️ Blank = the logo+name lockup every published footer already has. Same rule as the header's
  // brandStyle: a new option must never restyle a live site as a side effect of existing.
  brandStyle: "",
  brandLine2: "",
  brandLine2Color: "",
  // ⚠️ Blank on both, same rule again: no accent word means the name renders in one colour, which
  // is every footer already published. Nothing moves until it's picked.
  brandAccentWord: "",
  brandAccentColor: "",
  // Blank = the solid brand fill every existing footer and menu already draws.
  buttonStyle: "",
  // Blank = stacked, which is every footer already published.
  contactLayout: "",
  // ⚠️ These three ARE the old hardcoded values (py-14 / mt-12), so an untouched footer does not
  // move a pixel — the numbers just became reachable.
  paddingTop: 56,
  paddingBottom: 56,
  legalGap: 48,
  // Blank = drawn glyphs and three buttons. A client site never inherits SJC's artwork or
  // SJC's booking link by default.
  iconCall: "",
  iconText: "",
  iconEmail: "",
  bookHref: "",
  bookLabel: "Book a Call",
  bookIcon: "",
  // Match what was hardcoded, so an untouched footer does not move.
  contactWidth: 300,
  buttonWidthMobile: 50,
  // ⛔ OFF by default. A client footer usually wants to be SHORTER than the menu, and
  // turning this on for everyone would silently rewrite every existing footer's links.
  mirrorHeaderLinks: false,
};

export const IMAGE_DEFAULTS = {
  captionColor: "",
  src: "",
  alt: "",
  caption: "",
  maxWidth: 0,
  rounded: "16px",
  align: "center" as Align,
  spaceAbove: 24,
  spaceBelow: 0,
  linkUrl: "",
  openInNewTab: "yes",
  shape: "",
  zoom: 100,
  focus: "center",
};

/**
 * THE SIX SYSTEMS, IN THE ORDER A CUSTOMER MOVES THROUGH THEM - found, wanted, answered,
 * recovered, trusted, sent - with the connecting layer last. ⛔ The NAMES are the page names and
 * the search terms; they are not reworded here. The one-liner underneath is where the outcome
 * goes, so a visitor gets a consistent Problem-System-Outcome read across seven labels that are
 * otherwise a thing, a process, an outcome and a technology.
 */
// ⛔ THIS ORDER IS THE ARGUMENT, NOT A LIST. Steven, 2026-09-02: you do not turn paid ads on until
// the rest of the house is in order, so the sequence has to read as the build order of a business:
//   1 website (the front door)  ->  2 speed to lead (organic + existing customers already reach out)
//   3 reviews (do this from the day you open)  ->  4 database (you already paid for those names)
//   -> 5 paid ads LAST, because ads into a leaky machine just buy more voicemails.
//   -> 6 organic content, after ads: ads and content both SEND people to the website, so the house
//   is in order before either is switched on. You do not own the platform; you own the website.
// ⛔ AI IMPLEMENTATION IS NOT A SEVENTH SYSTEM. It is the glue under the six — the plumbing between
// them. Never counted as one of them, never listed alongside them: it renders as its own wide row.
// The nav and the home hero already run this order; this const was the one place that disagreed.
// ⚠️ 2026-11-28: copy rewritten for the home service roll-up investor (GTM.md); order left as is.
// ⚠️ 2026-12-16: lines rewritten for any business owner (med spa, real estate team, home service), equal weight (GTM.md 12-16).
// ⭐ ORDER FOR COACHES, AUTHORS AND INFLUENCERS (Steven, 2026-10-04): the content engine is SECOND, right after the
// website, because free social media is how this buyer gets attention; paid ads are LAST ("might die altogether").
// This supersedes the customer-journey order described in the comment above. The nav, the home page and the number
// on each system page were moved the same day; the strip below numbers by position.
// ⭐ 2026-12-26 (Steven): CUSTOMER ORDER WINS. Paid ads first (fastest), organic second, website, speed to lead,
// reviews, CRM Mastery + customer hub last. Replaces the 10-04 order above. Nav, home and page numbers match.
export const SIX_SYSTEMS = [
  { slug: "/booked-appointments", name: "We Fill The Calendar With Paid Ads", sub: "Paid Ads = Booked Appointments", line: "The fastest way to get new customers. Everyone who calls gets answered and booked." },
  { slug: "/automated-organic-content-engine", name: "We Get You Seen Every Day", sub: "Automated Organic Content Engine", line: "New customers who find you on their own. It takes longer and more work, and it keeps working." },
  { slug: "/premium-smart-websites", name: "We Build The Website You Own", sub: "Premium Smart Websites", line: "Where every ad and every post sends people, with booking right on the page." },
  { slug: "/speed-to-lead", name: "We Answer Every Call And Book The Job", sub: "Speed to Lead", line: "Every call, text and form answered in seconds, day or night, by AI employees who book the appointment on your calendar." },
  { slug: "/automated-five-star-reviews", name: "We Build Your Five Star Reputation", sub: "Automated Five Star Reviews", line: "Every customer asked for a review, every time, so the next one picks you." },
  { slug: "/crm-mastery", name: "We Sell Again to the People Who Already Know You", sub: "CRM Mastery and Your Customer Hub", line: "Your customers get a page of their own that brings them back for the next visit and the next sale." },
  { slug: "/ai-implementation", name: "AI Implementation", sub: "", line: "The layer that connects the other six systems so they get better every day." },
];

export const CONVERSATION_DEFAULTS = {
  caption: "",
  captionColor: "",
  chloeLabel: "Chloe",
  leadLabel: "Lead",
  messages: [
    { from: "chloe", text: "Hey! 80 pounds is a real goal — what's got you focused on making this happen right now?" },
    { from: "lead", text: "Can't buy bigger clothes! and I just wanted to look good at 56" },
    { from: "chloe", text: "Ha, I love that! Nothing like a closet full of clothes that don't fit to light a fire under you. Have you tried the weight-loss shots before, or is this new for you?" },
  ],
};

// The block catalog, typed with the Props map so fields + render params are inferred.
export const STAFFROSTER_DEFAULTS = {
  businessName: "Acme Healthcare",
  rows: [
    { name: "Dr. Alan Pierce", email: "dr.pierce@acmehealthcare.com", role: "Physician / Owner", isAI: false },
    { name: "Renee Salas", email: "renee@acmehealthcare.com", role: "Office Manager", isAI: false },
    { name: "Nina Alvarez", email: "nina@acmehealthcare.com", role: "Nurse", isAI: false },
    { name: "Chloe", email: "chloe@acmehealthcare.com", role: "Speed-to-Lead — Finding", isAI: true },
    { name: "Chloe", email: "chloe@acmehealthcare.com", role: "Booking Agent — Closing", isAI: true },
    { name: "Chloe", email: "chloe@acmehealthcare.com", role: "Customer Success — Retaining", isAI: true },
    { name: "Chloe", email: "chloe@acmehealthcare.com", role: "CRM Mastery", isAI: true },
    { name: "Chloe", email: "chloe@acmehealthcare.com", role: "Front Desk & Phones", isAI: true },
    { name: "Chloe", email: "chloe@acmehealthcare.com", role: "Cross-Sell", isAI: true },
  ] as { name: string; email: string; role: string; isAI: boolean }[],
};

// ── PAGE SETTINGS (the root panel) ────────────────────────────────────────────────────────────
// What a page IS, as opposed to what's on it. These show in the right-hand panel the moment the
// editor opens with no block selected — deliberately the first thing you see, because they used
// to live in code and could only be changed by a developer.
//
// The first four exist because of a real failure: a demo built for a business still previewed as
// "Steven James Consulting — AI employees for your business" when its link was texted, since a
// page with nothing of its own inherits the SJC site defaults from app/layout.tsx. Filling these
// in severs that inheritance. See generateMetadata in app/[slug]/page.tsx — it reads exactly these.
type RootProps = {
  title: string;
  description: string;
  businessName: string;
  shareImage: string;
  /**
   * A LIVE link to a library form, for a page whose questions are a STEP-BY-STEP WIZARD (/apply).
   *
   * ⚠️ ON THE PAGE BECAUSE THERE IS NO BLOCK TO PUT IT ON. A wizard's questions are thirteen
   * FormQuestion blocks spread across several FormStep blocks, and no single one of them owns the
   * set. Everything else links per block — see LeadForm and DesignSection.
   *
   * ⚠️ Read only by app/apply/page.tsx. It is inert on every other page, which is the cost of
   * having somewhere to put it at all.
   */
  formId: string;
};

/**
 * Copy a form library preset's questions into ONE LeadForm block, then forget the preset.
 *
 * `preset` is cleared on the way out, so a saved page never holds a reference to a library form.
 * That is the whole point of copy-on-use: editing the preset later cannot reach this page,
 * deleting it cannot break this page, and two clients sharing a preset can never affect each
 * other. The questions on the page ARE the record.
 *
 * Fetches rather than importing lib/forms — this runs in the browser, and the storage module
 * would drag the database client into the editor bundle.
 *
 * Written standalone and cast because Puck's own `resolveData` param type falls back to a
 * self-contradictory shape (`Record<string, boolean> & { id: string }`) when it can't infer, and
 * nothing can be assigned to it. The runtime contract is unaffected.
 */
/**
 * DROP CONTROLS THAT CANNOT APPLY, rather than leaving them on screen doing nothing.
 *
 * ⛔ BOTH OF THESE EXIST BECAUSE A RENDERER RETURNS EARLY. Card ignores seven box controls when
 * "No box" is picked; LeadForm ignores its band when the form is filling a column. In both cases
 * the controls stayed visible AND editable, which is exactly Steven's complaint about this panel:
 * *"plenty of choices, but only like half of them"* do anything, with nothing saying which half.
 *
 * ⚠️ Cast the same way `resolveLeadFormPreset` is: Puck's generics do not infer through an inline
 * arrow at the component, and widening `changed` by hand is worse than one cast at the seam.
 */
const dropFields = (fields: Record<string, unknown>, keys: string[]) => {
  const next = { ...fields };
  for (const k of keys) delete next[k];
  return next;
};

const hideWhenBare = ((data: { props?: Record<string, unknown> }, { fields }: { fields: Record<string, unknown> }) =>
  data?.props?.bare
    ? dropFields(fields, ["surface", "surfaceColor", "surfaceOpacity", "borderColor", "hoverBorderColor", "shadowColor", "radius"])
    : fields) as unknown as ComponentConfig<Props["Card"]>["resolveFields"];

/**
 * WHAT AN IMPORTED SECTION'S PANEL ACTUALLY SHOWS.
 *
 * ⛔ TWENTY-ONE FIELDS, AND ON A TYPICAL BAND MORE THAN HALF WERE NOISE. Steven, after a day of
 * hunting controls in it: *"the right sidebar where I edit all of the website pages should be
 * cleaned up… tell me if there's multiple stuff in the sidebar that needs deleted."*
 *
 * Three removals, each a different kind of wrong:
 *
 * 1. THE SIX FORM FIELDS ON A SECTION WITH NO FORM. Contact form, the library link, the button
 *    label, both thank-you fields and the imported questions showed on every band — a hero, a
 *    services row, a footer. They are meaningless unless the section contains a form, and
 *    `hasForm` already knows. That alone is most of the clutter.
 *
 * 2. MACHINERY THAT WAS NEVER A CONTROL. `sheet` renders nothing at all — it is the stylesheet id.
 *    `hasForm` and `formFields` are stamped at import and labelled "leave this alone". A control
 *    somebody must not touch should not be in the panel: leaving it there teaches people that
 *    parts of this screen are booby-trapped, which is how they stop trusting the rest of it.
 *
 * 3. `sticky` ON A SECTION THAT CANNOT USE IT. It only means anything on the header — a band in the
 *    middle of a page has nowhere to stick to (see the note on the wrapper in DesignSection.tsx).
 *
 * ⚠️ `html` STAYS. It is the escape hatch — the only way to change a sealed layout by hand — and
 * taking it away would close the one door that exists.
 */
const designSectionPanel = ((data: { props?: Record<string, unknown> }, { fields }: { fields: Record<string, unknown> }) => {
  const p = data?.props || {};
  const drop = ["sheet", "hasForm", "formFields"];
  // ⚠️ `calLink` STAYS VISIBLE when the section has one — it is the single thing Steven would want
  // to change about a booking band (a different event type, a client's own Cal account), and a
  // value only the importer can write is the failure this codebase keeps re-learning.
  if (!p.calLink) drop.push("calLink");
  if (!p.hasForm) drop.push("useRealForm", "formId", "formButton", "successHeading", "successBody");
  // The importer stamps ids `design-1`, `design-2`… in document order, so only the first block on a
  // page can be the header — the one place `sticky` does anything.
  if (String(p.id || "") !== "design-1") drop.push("sticky");
  return dropFields(fields, drop);
}) as unknown as ComponentConfig<Props["DesignSection"]>["resolveFields"];

const hideBandInColumn = ((data: { props?: Record<string, unknown> }, { fields }: { fields: Record<string, unknown> }) =>
  data?.props?.inColumn
    ? dropFields(fields, ["background", "paddingTop", "paddingBottom", "bandPadding"])
    : fields) as unknown as ComponentConfig<Props["LeadForm"]>["resolveFields"];

const resolveLeadFormPreset = (async (
  data: { props: Props["LeadForm"] },
  params: { changed?: Record<string, boolean> }
) => {
  const props = data.props;
  const id = String(props?.preset || "").trim();
  if (!params?.changed?.preset || !id) return { props };
  try {
    const res = await fetch("/api/forms", { credentials: "same-origin" });
    const body = await res.json();
    const f = (body?.forms || []).find((x: { id: string }) => x.id === id);
    if (!f) return { props: { ...props, preset: "" } };
    return {
      props: {
        ...props,
        preset: "",
        fields: (f.fields || []).map(
          (x: { label: string; type: string; fieldId: string; required?: boolean }) => ({
            label: x.label,
            // The block renders plain inputs, so the library's richer types collapse to the three
            // it understands. The KEY and the required flag ride along intact — those are what
            // keep the spreadsheet column stable and let a question be optional.
            inputType: x.type === "tel" || x.type === "email" ? x.type : "text",
            fieldId: x.fieldId,
            required: x.required ?? true,
          })
        ),
        buttonLabel: f.buttonLabel || props.buttonLabel,
        note: f.note ?? props.note,
        successHeading: f.successHeading || props.successHeading,
        successBody: f.successBody || props.successBody,
      },
    };
  } catch {
    // Leave the block exactly as it was; the picker stays available to try again.
    return { props: { ...props, preset: "" } };
  }
}) as unknown as ComponentConfig<Props["LeadForm"]>["resolveData"];

const baseConfig: Config<Props, RootProps> = {
  // Labels are written for the person filling them in, not for an SEO tool: they name WHERE the
  // text shows up, because that's the only thing that makes the field self-explanatory on sight.
  root: {
    fields: {
      title: {
        // ⛔ NOT A PLAIN TEXT FIELD, BECAUSE A TOKEN IS UNREADABLE. On a tokenised page this field
        // holds the literal characters `{{business.name}}`, so the one line naming the page told
        // Steven nothing about which page he had open. TokenText keeps the token stored — that is
        // what makes a phone number or a business name changeable in ONE place forever — and shows
        // the words it resolves to underneath. See components/puck/TokenText.tsx.
        type: "custom" as const,
        label: "Page title — the browser tab, and the bold line when this link is texted",
        render: ({ onChange, value }) => (
          <TokenText value={value as string} onChange={onChange as (v: string) => void} />
        ),
      },
      description: {
        // Same reason as `title` above: this holds tokens on an imported page, and a person has to
        // be able to read the sentence a prospect will see.
        type: "custom" as const,
        label: "Preview text — the sentence under the title in a text message or Google result",
        render: ({ onChange, value }) => (
          <TokenText value={value as string} onChange={onChange as (v: string) => void} />
        ),
      },
      // ⚠️ The label used to read "(leave blank on SJC's own pages)". The builder is a Steven
      // James Designs product and Consulting is one tenant in it — naming a specific tenant in a
      // field every other business also fills in is the landlord-vs-tenant confusion made visible,
      // and it read as an instruction to anyone who wasn't SJC. Says what the blank DOES instead.
      businessName: {
        type: "custom" as const,
        label: "Business name — the source line on the preview card (blank uses the website's own name)",
        render: ({ onChange, value }) => (
          <TokenText value={value as string} onChange={onChange as (v: string) => void} />
        ),
      },
      shareImage: {
        type: "custom" as const,
        label: "Preview image — the picture in the text-message card",
        render: ({ onChange, value }) => (
          <ImageUpload value={(value as string) || ""} onChange={onChange} />
        ),
      },
      // ── THE WIZARD'S LINK, AND WHY IT LIVES ON THE PAGE ─────────────────────────────────────
      // A step-by-step page (/apply) asks its questions through FormStep + FormQuestion blocks —
      // thirteen of them across several screens, with no single block that owns the set. So there
      // is nowhere to put a per-block link, and the page itself holds it.
      //
      // ⚠️ IT APPEARS ON EVERY PAGE'S SETTINGS AND DOES NOTHING ON MOST OF THEM. That is the
      // honest trade: a field that shows up where it's irrelevant, rather than a wizard that
      // can't be linked at all. The label says which pages it applies to.
      //
      // ⚠️ LINK IT TO THE LIBRARY COPY OF THAT PAGE'S OWN QUESTIONS, not to some other form. The
      // copy preserves each question's key, and those keys ARE the columns in the Discovery
      // Intake sheet — link a wizard to a form with different keys and the sheet starts a fresh
      // set of columns, orphaning everything collected so far.
      formId: {
        type: "custom" as const,
        label: "Step-by-step pages only (like /apply): link the questions to your library",
        render: ({ onChange, value }) => (
          <FormLink value={value as string} onChange={onChange as (v: string) => void} />
        ),
      },
    },
  },
  // The parts bin, grouped so the everyday kit is on top and the one-off legacy sections
  // (built for specific pages before the generic blocks existed) stay collapsed out of the way.
  // A block NOT listed in any category falls into "other" automatically.
  categories: {
    building: {
      title: "Building blocks",
      defaultExpanded: true,
      components: ["TalkingHero", "Section", "Columns", "Heading", "Text", "Button", "Card", "CheckList",
                   "PriceBox", "Conversation", "Image", "HeroImage", "Video", "Booking", "Spacer",
                   "Divider", "PhoneLink"] as (keyof Props)[],
    },
    forms: {
      title: "Forms",
      defaultExpanded: false,
      // ⚠️ ONE BLOCK, NOT THREE. A form is a SECTION now: drop LeadForm onto any page and it picks
      // its own shape — under five questions it just sits there, five or more and it steps through
      // screens in place (lib/formsShared surveyScreensOf). Steven, on why the old way felt wrong:
      // *"we don't need a full freaking page to put these survey forms on our website. We need a
      // section."*
      components: ["LeadForm"] as (keyof Props)[],
    },
    // ⚠️ KEPT, NOT DELETED — /apply IS BUILT OUT OF THESE. FormStep/FormQuestion are the
    // hand-assembled wizard: many blocks with no single one owning the set, which is exactly why
    // that page's library link had to live in PAGE settings rather than on a block. LeadForm
    // replaces them for anything new, but /apply is a live funnel made of them and has to stay
    // editable. Out of the everyday kit, not out of the builder.
    legacy: {
      title: "Step blocks (older pages)",
      defaultExpanded: false,
      components: ["FormStep", "FormQuestion"] as (keyof Props)[],
    },
    sitewide: {
      title: "Header & footer",
      defaultExpanded: false,
      components: ["SiteHeader", "SiteFooter"] as (keyof Props)[],
    },
    extras: {
      title: "Extras",
      defaultExpanded: false,
      components: ["StaffRoster"] as (keyof Props)[],
    },
    design: {
      title: "Imported design",
      defaultExpanded: false,
      components: ["DesignSection"] as (keyof Props)[],
    },
  },
  components: {
    // A section of a bought design. Created by the importer, not by dragging one on — an empty
    // one renders nothing, because there is no design in it to edit.
    DesignSection: {
      label: "Design section (imported)",
      // ⚠️ PHOTOS FIRST, AND ON PURPOSE. Words came first originally, and a section has ~16 of
      // them against one or two photos — so "Photos on this section" sat below a long scroll and
      // read as unreachable. The first person to use this concluded imported photos couldn't be
      // changed at all. A control nobody can find is the same as a control that isn't there.
      fields: {
        /**
         * ⛔ MACHINERY, DELIBERATELY INVISIBLE. Puck requires a field for every prop in its Props
         * map, and `sheet` has to be in that map or the value never reaches the component — which
         * is exactly how a correctly-stamped page still rendered `class="sjc-design"` with no
         * per-sheet class. So it is declared, and it renders nothing.
         *
         * It must NOT appear in the sidebar: it is a content hash, and a hash in front of a person
         * is the same mistake as `{{business.name}}` in a title field. It is set by the importer
         * and by admin/backfill-sheets, never by hand.
         */
        sheet: {
          type: "custom" as const,
          label: "",
          render: () => <></>,
        },
        // Only meaningful on a section that HAS a form; harmless elsewhere.
        useRealForm: {
          type: "radio" as const,
          label: "Contact form",
          options: [
            { label: "Use my real form (it delivers)", value: true },
            { label: "Show the design's mock form", value: false },
          ],
        },
        // ⚠️ A DESIGN'S CONTACT BOX COULD NOT BE LINKED TO THE LIBRARY, and the reason was simply
        // that this control didn't exist. The resolver has handled DesignSection since pointers
        // shipped, but with no field on the block there was nothing to set — so the form whose
        // questions are hardest to reach (baked into imported markup) was the one form that could
        // only ever be edited inside the design.
        //
        // Same control as LeadForm. Blank = the section keeps the questions it was imported with,
        // which is every existing site, so nothing moves until it's picked.
        formId: {
          type: "custom" as const,
          label: "Linked to a form in your library (live — edits follow)",
          render: ({ onChange, value }) => (
            <FormLink value={value as string} onChange={onChange as (v: string) => void} />
          ),
        },
        // ⚠️ THESE WERE THE ONLY WORDS ON AN IMPORTED DESIGN NOBODY COULD CHANGE.
        //
        // The button label and the thank-you copy were literals inside DesignSection, so a bought
        // design had one paragraph that was genuinely stuck — and it is the paragraph a customer
        // reads the instant after handing over their phone number. On a product sold as "every
        // word is editable", that was the exception nobody could find a field for.
        //
        // Blank keeps the wording the design shipped with, so nothing moves on existing sites.
        formButton: {
          type: "text" as const,
          label: "Button on the form",
        },
        successHeading: {
          type: "text" as const,
          label: "Thank-you heading",
        },
        successBody: {
          type: "textarea" as const,
          label: "Thank-you message",
        },
        // Only meaningful on the header section; harmless elsewhere. A bought design ships a
        // static header, and a small business's site is expected to keep the phone number and the
        // quote button reachable once a visitor has scrolled far enough to want them.
        sticky: {
          type: "radio" as const,
          label: "When scrolling",
          options: [
            { label: "Stays put", value: false },
            { label: "Sticks to the top", value: true },
          ],
        },
        // Same pickers as the native Section block, so imported and hand-built sections are
        // re-banded the same way. Blank = keep the design's own colours.
        background: { ...DESIGN_BG_FIELD, label: "Background" },
        foreground: { ...DESIGN_FG_FIELD, label: "Text colour" },
        // ⭐ ONE CHOICE FOR THE WHOLE BAND — colour, grid, glow and the text that has to move with
        // them. Steven: "if the design studio had these seven or eight to pick from... I could
        // just use whichever one I'd like." The two pickers above stay for a one-off colour.
        band: {
          type: "select" as const,
          label: "Band style",
          options: [
            { label: "Keep the design's own", value: "" },
            ...Object.entries(BAND_STYLES).map(([value, d]) => ({ label: d.label, value })),
          ],
        },
        // Same stepper as the native Section block, so imported and hand-built sections are
        // adjusted the same way. Blank = keep whatever spacing the design shipped with.
        paddingTop: {
          type: "custom" as const,
          label: "Space above (− / +)",
          render: ({ onChange, value }) => (
            <SizeStepper label={"Space above"}
              value={value as number}
              onChange={onChange}
              fallback={80}
              step={8}
              min={0}
            clearable unsetLabel="keeping the design\'s own spacing" />
          ),
        },
        paddingBottom: {
          type: "custom" as const,
          label: "Space below (− / +)",
          render: ({ onChange, value }) => (
            <SizeStepper label={"Space below"}
              value={value as number}
              onChange={onChange}
              fallback={80}
              step={8}
              min={0}
            clearable unsetLabel="keeping the design\'s own spacing" />
          ),
        },
        // ⛔ THE ONE THING A SEALED SECTION COULD NEVER DO. The 07-31 trade — every word, photo,
        // colour and space editable, but *"you cannot MOVE elements"* — sent every layout change
        // back to the design tool. Right for arbitrary rearrangement; wrong for the case that
        // keeps recurring, a single-column band that should read as two.
        //
        // Sits with the spacing steppers because it is the same kind of control and works the same
        // way: injected at render, never markup surgery, and blank restores the design exactly.
        columns: {
          type: "radio" as const,
          label: "Columns",
          options: [
            { label: "As designed", value: 0 },
            { label: "2", value: 2 },
            { label: "3", value: 3 },
          ],
        },
        splitAfter: {
          type: "custom" as const,
          label: "Where the split falls",
          render: ({ onChange, value }) => (
            <SizeStepper label={"Items on the left"}
              value={value as number}
              onChange={onChange}
              fallback={1}
              step={1}
              min={1}
            clearable unsetLabel="letting the design flow" />
          ),
        },
        flip: {
          type: "radio" as const,
          label: "Side to side",
          options: [
            { label: "As designed", value: false },
            { label: "Swap left/right", value: true },
          ],
        },
        images: {
          type: "array" as const,
          label: "Photos on this section",
          // Short and obviously an item. A full alt-text paragraph as the summary looked like
          // static label text rather than something you click to open.
          getItemSummary: (item: DesignImage, i) => {
            const alt = (item?.alt || "").trim();
            const n = (i ?? 0) + 1;
            return alt ? `Photo ${n} — ${alt.slice(0, 32)}${alt.length > 32 ? "…" : ""}` : `Photo ${n}`;
          },
          arrayFields: {
            src: {
              type: "custom" as const,
              label: "Photo — click to replace",
              render: ({ onChange, value }) => (
                <ImageUpload value={value as string} onChange={onChange} />
              ),
            },
            // ── THE FRAME, then THE PHOTO INSIDE IT. Two different things, and the order of
            // these fields is the explanation: size the panel, then decide what shows in it.
            //
            // ⚠️ The frame takes its height from the PHOTO'S proportions unless you set one here,
            // which is why a hero photo is always shorter than the text column beside it and no
            // amount of reframing fixes it. Blank = the design's own size.
            // ⚠️ SHAPE FIRST, HEIGHT SECOND — the order is the advice.
            //
            // A ratio is relative, so it is right at every width with no breakpoint and nothing to
            // re-check on a phone. A pixel height says "this many pixels, everywhere, forever",
            // which is how a 620px frame ended up swallowing a 390px phone screen.
            frameShape: {
              type: "select" as const,
              label: "Frame shape — sizes itself on every screen",
              options: [
                { label: "As designed", value: "" },
                { label: "Match the column beside it", value: "match" },
                { label: "Wide 16:9", value: "16/9" },
                { label: "Landscape 4:3", value: "4/3" },
                { label: "Square", value: "1/1" },
                { label: "Portrait 3:4", value: "3/4" },
                { label: "Tall 2:3", value: "2/3" },
              ],
            },
            frameHeight: {
              type: "custom" as const,
              label: "Frame height — exact px, desktop only (use Shape first)",
              render: ({ onChange, value }) => (
                <SizeStepper label={"Frame height — exact px, desktop only (use Shape first)"} value={value as number} onChange={onChange} fallback={420} step={20} min={0} />
              ),
            },
            frameWidth: {
              type: "custom" as const,
              label: "Frame width — % of its column (over 100 spills out)",
              render: ({ onChange, value }) => (
                <SizeStepper label={"Frame width — % of its column (over 100 spills out)"} value={value as number} onChange={onChange} fallback={100} step={5} min={0} unit="%" />
              ),
            },
            // ── THE BAND. What makes a photo read as glass rather than a rectangle pasted on
            // the page: a visible margin of frame around it, in its own colour, with a glow under
            // it. The Designs site has it; the ten-pager's design draws its photo edge-to-edge.
            bandWidth: {
              type: "custom" as const,
              label: "Band around the photo — width (px)",
              render: ({ onChange, value }) => (
                <SizeStepper label={"Band around the photo — width"} value={value as number} onChange={onChange} fallback={14} step={2} min={0} />
              ),
            },
            bandColor: SURFACE_FIELDS.bandColor,
            glowColor: { ...SURFACE_FIELDS.glowColor, label: "Glow under the frame" },
            // The SAME three controls as the Image block — a photo is reframed the one way
            // everywhere, not a different way depending on where it came from.
            shape: {
              type: "select" as const,
              label: "Shape — crop the image to fit",
              options: [
                { label: "As designed (no crop)", value: "" },
                { label: "Landscape 4:3", value: "4/3" },
                { label: "Wide 16:9", value: "16/9" },
                { label: "Square", value: "1/1" },
                { label: "Tall 3:4", value: "3/4" },
              ],
            },
            zoom: {
              type: "custom" as const,
              label: "Zoom % (100 = fit, higher = closer)",
              render: ({ onChange, value }) => (
                <SizeStepper label={"Zoom % (100 = fit, higher = closer)"} value={value as number} onChange={onChange} fallback={100} step={10} min={100} allowZero={false} unit="%" />
              ),
            },
            focus: {
              type: "select" as const,
              label: "Keep in view — what the crop centres on",
              options: [
                { label: "Centre", value: "center" },
                { label: "Top", value: "top" },
                { label: "Bottom", value: "bottom" },
                { label: "Left", value: "left" },
                { label: "Right", value: "right" },
                { label: "Top left", value: "left top" },
                { label: "Top right", value: "right top" },
                { label: "Bottom left", value: "left bottom" },
                { label: "Bottom right", value: "right bottom" },
              ],
            },
            alt: { type: "text" as const, label: "Describe the photo (for Google + screen readers)" },
            key: { type: "text" as const, label: "Token (do not change)" },
          },
        },
        links: {
          type: "array" as const,
          label: "Where the links go",
          getItemSummary: (item: DesignLink, i) => item?.label || `Link ${(i ?? 0) + 1}`,
          arrayFields: {
            href: {
              type: "text" as const,
              label: "Goes to — a page (/about), a section (#services), tel:+12105551234 or mailto:",
            },
            label: { type: "text" as const, label: "Which link this is" },
            // Every button and pill on the page IS a link, and the importer already stamps
            // data-sjc-link on each one — so the list of things you can restyle already existed
            // and needed no new detection at all.
            ...SURFACE_FIELDS,
            key: { type: "text" as const, label: "Token (do not change)" },
          },
        },
        // ── FEATURE CARDS. Steven's name for them, so the panel says what he'd say.
        //
        // ⚠️ ONE ROW FOR THE WHOLE SET, NOT ONE PER CARD. Six cards styled individually is six
        // chances to drift apart, and it is the fastest way to a forty-entry panel nobody can
        // read. The look is shared; only the DESTINATIONS differ, which is exactly how they are
        // used — same card, different page behind it.
        boxes: {
          type: "array" as const,
          label: "Feature cards",
          getItemSummary: (item: DesignBoxGroup) => item?.label || "Feature cards",
          arrayFields: {
            ...SURFACE_FIELDS,
            hrefs: {
              type: "array" as const,
              label: "Where each card goes (blank = not clickable)",
              getItemSummary: (_: unknown, i) => `Card ${(i ?? 0) + 1}`,
              arrayFields: {
                href: {
                  type: "text" as const,
                  label: "A page (/custom-websites), a calendar link, or blank",
                },
              },
            },
            // Carriers. Puck requires a field for every prop, so they are declared rather than
            // hidden — nothing above depends on anyone touching them.
            key: { type: "text" as const, label: "Token (do not change)" },
            label: { type: "text" as const, label: "Name (set at import)" },
            count: { type: "number" as const, label: "How many (set at import)" },
            captions: {
              type: "array" as const,
              label: "Card headings (set at import)",
              arrayFields: { caption: { type: "text" as const, label: "Heading" } },
            },
          },
        },
        // ⚠️ OUR OWN FIELD, not Puck's array field. A bought design lands as forty-odd rows in one
        // section, so this needs a search box — and clicking a word on the canvas has to open
        // that word's row, which through Puck's array field means selecting content-hashed class
        // names that break silently on the next upgrade. See DesignTextField.
        text: {
          type: "custom" as const,
          label: "Words on this section",
          render: ({ onChange, value }) => (
            <DesignTextField
              value={value as DesignText[]}
              onChange={onChange as (v: DesignText[]) => void}
            />
          ),
        },
        // Deliberately last and plain: this is the design itself. Editing it by hand is how you
        // break the layout you paid for.
        html: { type: "textarea" as const, label: "Markup (imported — leave this alone)" },
        // Carriers, set by the importer. Puck requires a field for every prop, so they are here
        // rather than hidden — but nothing above depends on anyone touching them.
        //
        // ⚠️ formButton USED TO LIVE HERE, buried under "leave this alone" and labelled
        // "(imported)". It is one of the three things Steven actually wanted to change on his own
        // site, so it moved up beside the form settings. A control filed under carriers is a
        // control nobody finds — the same lesson as photos-before-words above.
        formFields: {
          type: "array" as const,
          label: "Form questions (imported)",
          getItemSummary: (item: { label?: string }, i) => item?.label || `Question ${(i ?? 0) + 1}`,
          arrayFields: {
            label: { type: "text" as const, label: "Question" },
            inputType: {
              type: "select" as const,
              label: "Answer type",
              options: [
                { label: "Text", value: "text" },
                { label: "Email", value: "email" },
                { label: "Phone", value: "tel" },
              ],
            },
          },
        },
        calLink: {
          type: "text" as const,
          label: "Booking calendar — your Cal.com link",
        },
        hasForm: {
          type: "radio" as const,
          label: "Section contains a form (imported — leave this alone)",
          options: [
            { label: "No", value: false },
            { label: "Yes", value: true },
          ],
        },
      },
      defaultProps: DESIGNSECTION_DEFAULTS as Props["DesignSection"],
      resolveFields: designSectionPanel,
      // ⚠️ THIS IS AN EXPLICIT PROP BRIDGE, NOT A SPREAD — every prop has to be named TWICE, in the
      // destructure and again below. A prop declared in the Props map, given a field and given a
      // default still reaches the component as `undefined` if it is missing from these two lists,
      // and nothing warns: the page renders, just without whatever that prop controlled.
      //
      // That is exactly how `sheet` went missing. It was added to the type, the field and the
      // defaults, the data was stamped correctly, and the block still rendered `class="sjc-design"`
      // with no per-sheet class — harmless while every sheet was scoped under the shared class, and
      // fatal for the next import, which compiles scoped to `.sjc-design-<id>` and would have come
      // out completely unstyled with every receipt green.
      // ⛔ AND IT HAPPENED AGAIN, TO `columns`, THE DAY THE WARNING ABOVE WAS SITTING RIGHT HERE
      // (2026-08-13). The field was declared, the type was declared, the default was declared, the
      // CSS generator was written and the component read the prop — and this bridge forwarded
      // neither `columns` nor `id`, which columnCss() needs to scope the rule to one block. So the
      // control appeared in the panel, saved, showed "Saved", and moved nothing. It typechecked,
      // because the bridge is where the two halves stop being type-connected. Shipped in d491b9b
      // and announced as working.
      //
      // ⚠️ THE LESSON IS NOT "BE MORE CAREFUL" — this comment already said to be careful. It is
      // that a field is not a control until something has been set on a page and LOOKED AT.
      // scripts/check-prop-bridge.mjs is the mechanical half of that and was too loose to catch
      // its own flagship case; it is tightened in the same commit as this fix.
      render: ({ id, sheet, html, text, images, links, boxes, sticky, paddingTop, paddingBottom, columns, splitAfter, flip, background, foreground, band, hasForm, useRealForm, formFields, formButton, successHeading, successBody, calLink, puck }) => (
        // ⛔ DesignSectionLive, NOT DesignSection — it resolves {{business.*}} for DISPLAY so the
        // canvas shows the phone number instead of the token. Storage keeps the token; nothing is
        // written. Pass-through when not editing. See components/puck/DesignSectionLive.tsx.
        <DesignSectionLive
          // Marks each filled word so a click on the canvas can name its row. Editor only.
          editing={puck?.isEditing}
          // Scopes the columns rule to THIS block — sheetScope() is shared by every section from
          // the same design, so without the id one setting would column every band on the page.
          id={id}
          sheet={sheet}
          html={html}
          text={text}
          images={images}
          links={links}
          boxes={boxes}
          sticky={sticky}
          paddingTop={paddingTop}
          paddingBottom={paddingBottom}
          columns={columns}
          calLink={calLink}
          splitAfter={splitAfter}
          flip={flip}
          background={background}
          foreground={foreground}
          band={band}
          hasForm={hasForm}
          useRealForm={useRealForm}
          formFields={formFields}
          formButton={formButton}
          successHeading={successHeading}
          successBody={successBody}
        />
      ),
    },
    Card: {
      label: "Card (white box)",
      fields: {
        badge: { type: "text" as const, label: "Number badge (optional — e.g. 1)" },
        badgeColor: {
          type: "custom" as const,
          label: "Badge colour (blank = site blue)",
          render: ({ field, onChange, value }) => (
            <ColorField label={field?.label} value={value as string} onChange={onChange} />
          ),
        },
        badgePosition: {
          type: "radio" as const,
          label: "Badge position",
          options: [
            { label: "Inside, top-left", value: "" },
            { label: "Floating on the top edge", value: "edge" },
          ],
        },
        icon: { type: "select" as const, label: "Icon", options: ICON_OPTIONS },
        iconColor: {
          type: "custom" as const,
          label: "Icon colour",
          render: ({ field, onChange, value }) => (
            <ColorField label={field?.label} value={value as string} onChange={onChange} />
          ),
        },
        // TYPE CONTROLS (2026-07-30). Each of the card's three text lines gets its own size and
        // colour, matching what the Text and Heading blocks already offer. Before this, wanting a
        // bigger eyebrow meant deleting it and stacking a separate Text box above the card — a
        // workaround that has to be rebuilt every time the row is touched. Blank/0 = the card's
        // built-in styling, so no existing card changes.
        eyebrow: { type: "text" as const, label: "Top line — small label (optional)" },
        // allowZero={false} + a fallback matching the card's REAL default size, so an untouched
        // field shows the size the text is actually rendering at (12/20/16) and steps from
        // there. With allowZero on it displayed a meaningless "0px" that "−" couldn't move.
        eyebrowSize: {
          type: "custom" as const,
          label: "Top line — size",
          render: ({ onChange, value }) => (
            <SizeStepper label={"Top line — size"} value={value as number} onChange={onChange} fallback={12} step={2} min={8} allowZero={false} />
          ),
        },
        eyebrowColor: {
          type: "custom" as const,
          label: "Top line — colour",
          render: ({ field, onChange, value }) => (
            <ColorField label={field?.label} value={value as string} onChange={onChange} />
          ),
        },
        eyebrowBold: {
          type: "radio" as const,
          label: "Top line — weight",
          options: [
            { label: "Bold", value: true },
            { label: "Normal", value: false },
          ],
        },
        eyebrowCaps: {
          type: "radio" as const,
          label: "Top line — letters",
          options: [
            { label: "ALL CAPS", value: true },
            { label: "Normal case", value: false },
          ],
        },
        // ── SURFACE. "White box" is the original and stays the default, so nothing already
        // built moves. Glass is what makes a card sit on a dark band like a bought design does.
        surface: {
          type: "radio" as const,
          label: "Card surface",
          options: [
            { label: "White box", value: "" },
            { label: "Glass (on dark)", value: "glass" },
            { label: "Outline only", value: "outline" },
          ],
        },
        surfaceColor: {
          type: "custom" as const,
          label: "Glass tint (blank = white)",
          render: ({ field, onChange, value }) => (
            <ColorField label={field?.label} value={value as string} onChange={onChange} />
          ),
        },
        surfaceOpacity: {
          type: "custom" as const,
          label: "How solid the glass is (− / +)",
          render: ({ onChange, value }) => (
            <SizeStepper label={"How solid the glass is"} value={value as number} onChange={onChange} fallback={7} step={5} min={0} />
          ),
        },
        borderColor: {
          type: "custom" as const,
          label: "Hairline edge (blank = white)",
          render: ({ field, onChange, value }) => (
            <ColorField label={field?.label} value={value as string} onChange={onChange} />
          ),
        },
        hoverBorderColor: {
          type: "custom" as const,
          label: "Edge on hover (blank = no change)",
          render: ({ field, onChange, value }) => (
            <ColorField label={field?.label} value={value as string} onChange={onChange} />
          ),
        },
        shadowColor: {
          type: "custom" as const,
          label: "Glow underneath (blank = none)",
          render: ({ field, onChange, value }) => (
            <ColorField label={field?.label} value={value as string} onChange={onChange} />
          ),
        },
        hoverLift: {
          type: "radio" as const,
          label: "Lift on hover",
          options: [
            { label: "No", value: false },
            { label: "Yes", value: true },
          ],
        },
        radius: {
          type: "custom" as const,
          label: "Corner rounding (− / +)",
          render: ({ onChange, value }) => (
            <SizeStepper label={"Corner rounding"} value={value as number} onChange={onChange} fallback={16} step={4} min={0} />
          ),
        },
        heading: { type: "textarea" as const, label: "Middle line — the card's heading (an H3 for Google)" },
        headingSize: {
          type: "custom" as const,
          label: "Middle line — size",
          render: ({ onChange, value }) => (
            <SizeStepper label={"Middle line — size"} value={value as number} onChange={onChange} fallback={20} step={2} min={10} allowZero={false} />
          ),
        },
        headingColor: {
          type: "custom" as const,
          label: "Middle line — colour",
          render: ({ field, onChange, value }) => (
            <ColorField label={field?.label} value={value as string} onChange={onChange} />
          ),
        },
        headingBold: {
          type: "radio" as const,
          label: "Middle line — weight",
          options: [
            { label: "Bold", value: true },
            { label: "Normal", value: false },
          ],
        },
        body: { type: "textarea" as const, label: "Bottom line — paragraph" },
        bodySize: {
          type: "custom" as const,
          label: "Bottom line — size",
          render: ({ onChange, value }) => (
            <SizeStepper label={"Bottom line — size"} value={value as number} onChange={onChange} fallback={16} step={2} min={10} allowZero={false} />
          ),
        },
        bodyColor: {
          type: "custom" as const,
          label: "Bottom line — colour",
          render: ({ field, onChange, value }) => (
            <ColorField label={field?.label} value={value as string} onChange={onChange} />
          ),
        },
        bodyBold: {
          type: "radio" as const,
          label: "Bottom line — weight",
          options: [
            { label: "Bold", value: true },
            { label: "Normal", value: false },
          ],
        },
        centered: {
          type: "radio" as const,
          label: "Text",
          options: [
            { label: "Left", value: false },
            { label: "Centred", value: true },
          ],
        },
        layout: {
          type: "radio" as const,
          label: "Layout",
          options: [
            { label: "Stacked (icon above)", value: "" },
            { label: "Row (icon beside — contact details)", value: "row" },
          ],
        },
        bare: {
          type: "radio" as const,
          label: "Card box",
          options: [
            // ⛔ WAS ALSO "White box", WORD FOR WORD THE FIRST OPTION OF `surface` ABOVE — two
            // different fields in one panel offering the identical phrase for different things.
            { label: "Keep the box", value: false },
            { label: "No box (sits on the band)", value: true },
          ],
        },
      },
      /**
       * ⛔ NO BOX MEANS THE BOX CONTROLS ARE DEAD — SO THEY LEAVE THE PANEL.
       *
       * Card.tsx returns early when `bare` is on, which silently ignored seven controls that
       * stayed on screen and stayed editable: the surface, its tint and opacity, both edge
       * colours, the glow and the corner radius. Steven's exact complaint about this panel was
       * "plenty of choices, but only like half of them" do anything — and here that was literally
       * true, with nothing on screen saying which half.
       *
       * Hiding beats relabelling: a control that cannot apply should not be arguing for attention
       * next to six that can.
       */
      resolveFields: hideWhenBare,
      defaultProps: CARD_DEFAULTS as CardBlock,
      render: ({ badge, eyebrow, heading, body, icon, iconColor, badgeColor, badgePosition, centered, layout, bare, eyebrowSize, eyebrowColor, headingSize, headingColor, bodySize, bodyColor, eyebrowBold, headingBold, bodyBold, eyebrowCaps, surface, surfaceColor, surfaceOpacity, borderColor, hoverBorderColor, shadowColor, hoverLift, radius }) => (
        <Card
          badge={badge} eyebrow={eyebrow} heading={heading} body={body}
          icon={icon} iconColor={iconColor} badgeColor={badgeColor}
          badgePosition={badgePosition} centered={centered}
          layout={layout} bare={bare}
          eyebrowSize={eyebrowSize} eyebrowColor={eyebrowColor}
          headingSize={headingSize} headingColor={headingColor}
          bodySize={bodySize} bodyColor={bodyColor}
          eyebrowBold={eyebrowBold} headingBold={headingBold} bodyBold={bodyBold}
          eyebrowCaps={eyebrowCaps}
          surface={surface} surfaceColor={surfaceColor} surfaceOpacity={surfaceOpacity}
          borderColor={borderColor} hoverBorderColor={hoverBorderColor} shadowColor={shadowColor}
          hoverLift={hoverLift} radius={radius}
        />
      ),
    },

    // The customer's path across several steps, with the ones you own lit up. See ChainStrip.tsx
    // for why the connector is drawn on the node rather than between them.
    ChainStrip: {
      label: "Chain (journey strip)",
      fields: {
        onDark: {
          type: "radio" as const,
          label: "Sitting on",
          // ⚠️ The studio is LIGHT-first: a block's text defaults to ink, which vanishes on a dark
          // band. Every block that can sit on either ground has to be told which one it landed on.
          options: [
            { label: "A dark band", value: true },
            { label: "A light band", value: false },
          ],
        },
        color: {
          type: "select" as const,
          label: "Accent",
          options: [
            { label: "Accent", value: "accent" },
            { label: "Second accent", value: "secondary" },
            { label: "Highlight", value: "highlight" },
          ],
        },
        nodes: {
          type: "array" as const,
          label: "Steps",
          arrayFields: {
            k: { type: "text" as const, label: "Step" },
            note: { type: "text" as const, label: "Small line under it" },
            mine: {
              type: "radio" as const,
              label: "Do we own this one?",
              options: [
                { label: "Yes — lit up", value: true },
                { label: "No — dimmed", value: false },
              ],
            },
          },
          getItemSummary: (i: { k?: string }) => i?.k || "step",
          defaultItemProps: { k: "New step", note: "", mine: false },
        },
      },
      defaultProps: CHAINSTRIP_DEFAULTS as ChainStripBlock,
      render: ({ nodes, color, onDark }) => <ChainStrip nodes={nodes} color={color} onDark={onDark} />,
    },

    // Questions the visitor answers to reach the diagnosis himself. ⛔ Nothing is submitted or
    // stored — see SelfCheck.tsx. "No email, no form" is a promise the block keeps.
    SelfCheck: {
      label: "Self-check (questions)",
      fields: {
        onDark: {
          type: "radio" as const,
          label: "Sitting on",
          // ⚠️ The studio is LIGHT-first: a block's text defaults to ink, which vanishes on a dark
          // band. Every block that can sit on either ground has to be told which one it landed on.
          options: [
            { label: "A dark band", value: true },
            { label: "A light band", value: false },
          ],
        },
        color: {
          type: "select" as const,
          label: "Accent",
          options: [
            { label: "Accent", value: "accent" },
            { label: "Second accent", value: "secondary" },
            { label: "Highlight", value: "highlight" },
          ],
        },
        questions: {
          type: "array" as const,
          label: "Questions",
          arrayFields: {
            q: { type: "text" as const, label: "Question" },
            verdict: { type: "textarea" as const, label: "What you say when they pick a bad answer" },
            options: {
              type: "array" as const,
              label: "Answers",
              arrayFields: {
                label: { type: "text" as const, label: "Answer" },
                bad: {
                  type: "radio" as const,
                  label: "Is this a problem?",
                  options: [
                    { label: "Yes — flag it", value: true },
                    { label: "No — fine", value: false },
                  ],
                },
              },
              getItemSummary: (i: { label?: string }) => i?.label || "answer",
              defaultItemProps: { label: "New answer", bad: false },
            },
          },
          getItemSummary: (i: { q?: string }) => i?.q || "question",
          defaultItemProps: { q: "New question", verdict: "", options: [{ label: "Yes", bad: false }, { label: "No", bad: true }] },
        },
        summaryNone: { type: "textarea" as const, label: "Summary — nothing flagged" },
        summaryOne: { type: "textarea" as const, label: "Summary — one flagged" },
        summaryMany: { type: "textarea" as const, label: "Summary — several flagged ({n} = how many)" },
        summaryTail: { type: "textarea" as const, label: "Line under the summary" },
      },
      defaultProps: SELFCHECK_DEFAULTS as SelfCheckBlock,
      render: ({ questions, color, onDark, summaryNone, summaryOne, summaryMany, summaryTail }) => (
        <SelfCheck questions={questions} color={color} onDark={onDark} summaryNone={summaryNone}
          summaryOne={summaryOne} summaryMany={summaryMany} summaryTail={summaryTail} />
      ),
    },

    CheckList: {
      label: "Checklist (dot + line)",
      fields: {
        dotColor: {
          type: "select" as const,
          label: "Dot colour",
          // Labelled by ROLE, not by colour name — "Second accent" stays true after a re-skin;
          // an option called "Green" is a lie the moment the palette moves.
          options: [
            { label: "Second accent", value: "secondary" },
            { label: "Accent", value: "accent" },
            { label: "Ink", value: "ink" },
          ],
        },
        textColor: { ...COLOR_FIELD, label: "Text colour" },
        rows: {
          type: "array" as const,
          label: "Items",
          arrayFields: {
            heading: { type: "text" as const, label: "Bold line" },
            body: { type: "textarea" as const, label: "Supporting line" },
          },
          getItemSummary: (i: { heading?: string }) => i?.heading || "item",
          defaultItemProps: { heading: "New item", body: "What it means for them." },
        },
      },
      defaultProps: CHECKLIST_DEFAULTS as CheckListBlock,
      render: ({ dotColor, textColor, rows }) => <CheckList dotColor={dotColor} textColor={textColor} rows={rows} />,
    },

    // The proof-numbers row every bought design has. Rebuilding one by hand meant a Columns block
    // holding six alternating Headings and Texts — twelve fields, spacing tuned by eye, and a
    // layout that broke the moment a fourth number was added.
    Stats: {
      label: "Numbers row (40+ · 100% · 4.9★)",
      fields: {
        items: {
          type: "array" as const,
          label: "Numbers",
          getItemSummary: (i: { value?: string; label?: string }) => i?.value || i?.label || "number",
          defaultItemProps: { value: "100%", label: "What it measures" },
          arrayFields: {
            value: { type: "text" as const, label: "The number (40+, 100%, 4.9★)" },
            label: { type: "text" as const, label: "What it measures" },
          },
        },
        valueColor: {
          type: "custom" as const,
          label: "Number colour",
          render: ({ field, onChange, value }) => (
            <ColorField label={field?.label} value={value as string} onChange={onChange} />
          ),
        },
        labelColor: { ...COLOR_FIELD, label: "Label colour" },
        valueSize: {
          type: "custom" as const,
          label: "Number size (0 = fits the screen automatically)",
          render: ({ onChange, value }) => (
            <SizeStepper label={"Number size (0 = fits the screen automatically)"} value={value as number} onChange={onChange} fallback={0} step={2} min={0} />
          ),
        },
        align: {
          type: "radio" as const,
          label: "Align",
          options: [
            { label: "Centre", value: "center" },
            { label: "Left", value: "left" },
          ],
        },
      },
      defaultProps: STATS_DEFAULTS as Props["Stats"],
      render: ({ items, valueColor, labelColor, valueSize, align }) => (
        <Stats items={items} valueColor={valueColor} labelColor={labelColor} valueSize={valueSize} align={align} />
      ),
    },

    PriceBox: {
      label: "Price box",
      fields: {
        topAmount: { type: "text" as const, label: "Top price (e.g. $795)" },
        topNote: { type: "text" as const, label: "Line under the top price" },
        bottomAmount: { type: "text" as const, label: "Second price (leave blank for one price)" },
        bottomSuffix: { type: "text" as const, label: "Suffix (e.g. /month)" },
        bottomNote: { type: "text" as const, label: "Line under the second price" },
        footnote: { type: "textarea" as const, label: "Small print underneath" },
        onDark: {
          type: "radio" as const,
          label: "Sitting on",
          // ⚠️ The studio is LIGHT-first: a block's text defaults to ink, which vanishes on a dark
          // band. Every block that can sit on either ground has to be told which one it landed on.
          options: [
            { label: "A dark band", value: true },
            { label: "A light band", value: false },
          ],
        },
        background: { ...COLOR_FIELD, label: "Card background" },
        textColor: { ...COLOR_FIELD, label: "Price colour" },
        priceSize: {
          type: "custom" as const,
          label: "Price size (top figure; bottom scales with it)",
          render: ({ onChange, value }) => (
            <SizeStepper label={"Price size"} value={value as number} onChange={onChange} fallback={60} step={4} min={20} allowZero={false} />
          ),
        },
      },
      defaultProps: PRICEBOX_DEFAULTS as PriceBoxBlock,
      render: ({ topAmount, topNote, bottomAmount, bottomSuffix, bottomNote, footnote, onDark, background, textColor, priceSize }) => (
        <PriceBox
          topAmount={topAmount}
          topNote={topNote}
          bottomAmount={bottomAmount}
          bottomSuffix={bottomSuffix}
          bottomNote={bottomNote}
          footnote={footnote}
          onDark={onDark}
          background={background}
          textColor={textColor}
          priceSize={priceSize}
        />
      ),
    },

    LeadForm: {
      label: "Lead form (name / phone / etc.)",
      fields: {
        // First, because it's the fast path: pick a preset and the questions below fill in.
        // TWO WAYS TO GET QUESTIONS, and they are deliberately different tools.
        //
        // "Linked to" is a LIVE pointer: the library owns the questions and editing the form
        // updates every page pointing at it. That is what Steven asked for — *"if I change a
        // question in the form library, whatever's on their website should update."*
        //
        // "Start from a preset" below still COPIES, and is kept for the case where a page needs a
        // one-off variant of a standard form without dragging every other page along with it.
        formId: {
          type: "custom" as const,
          label: "Linked to a form in your library (live — edits follow)",
          render: ({ onChange, value }) => (
            <FormLink value={value as string} onChange={onChange as (v: string) => void} />
          ),
        },
        preset: {
          type: "custom" as const,
          label: "…or start from a preset and edit here (a one-off copy)",
          render: ({ onChange }) => <FormPicker onApply={(id) => onChange(id)} />,
        },
        // ⛔ THE FORM HAD NO CUSTOMER-FACING TITLE. The library name is internal, so the only way
        // to say what this form is was a Text block above it — which has no band, so the colour
        // started below the heading and the section looked broken.
        heading: { type: "text" as const, label: "Heading the customer sees (optional)" },
        subheading: { type: "textarea" as const, label: "Line under the heading (optional)" },
        // One word, no "#". Buttons anywhere on the site then link to /#<word> and land here.
        anchor: {
          type: "text" as const,
          label: 'Link name — type "book" and any button can point at /#book',
        },
        headingColor: {
          ...COLOR_FIELD,
          label: "Heading colour (blank = the page's own)",
        },
        theme: {
          type: "radio" as const,
          label: "Sitting on",
          options: [
            { label: "A light band", value: "light" },
            { label: "A dark band", value: "dark" },
          ],
        },
        inColumn: {
          type: "radio" as const,
          label: "Width",
          options: [
            { label: "Centred island", value: false },
            { label: "Fill the column", value: true },
          ],
        },
        // ⛔ THE BAND BELONGS TO THIS BLOCK, BECAUSE IT CANNOT BELONG TO A SECTION.
        // "Section (band)" has no drop zone — every block is a sibling, never a child — so a form
        // can never be placed inside one and inherit its colour. Steven hit exactly that: he could
        // colour the band holding the heading, and the form underneath it stayed white.
        background: {
          type: "custom" as const,
          label: "Background colour behind the form (blank = none)",
          render: ({ field, onChange, value }) => (
            <ColorField label={field?.label} value={value as string} onChange={onChange} />
          ),
        },
        // ⛔ SPLIT, LIKE EVERY OTHER BLOCK. This was one combined dial while Heading, Text, Image,
        // HeroImage, Section, DesignSection and the footer all give two — the exact "different
        // shit for every section" Steven called out.
        paddingTop: {
          type: "custom" as const,
          label: "Space above (− / +)",
          render: ({ onChange, value }: { onChange: (v: number) => void; value: unknown }) => (
            <SizeStepper value={value as number} onChange={onChange as (v: number | null) => void} fallback={64} step={8} min={0} />
          ),
        },
        paddingBottom: {
          type: "custom" as const,
          label: "Space below (− / +)",
          render: ({ onChange, value }: { onChange: (v: number) => void; value: unknown }) => (
            <SizeStepper value={value as number} onChange={onChange as (v: number | null) => void} fallback={64} step={8} min={0} />
          ),
        },
        source: { type: "text" as const, label: "Source tag (shows in the intake sheet)" },
        fields: {
          type: "array" as const,
          label: "Questions",
          arrayFields: {
            label: { type: "text" as const, label: "Question" },
            inputType: {
              type: "select" as const,
              label: "Answer type",
              options: [
                { label: "Short text", value: "text" },
                { label: "Phone", value: "tel" },
                { label: "Email", value: "email" },
              ],
            },
          },
          getItemSummary: (i: { label?: string }) => i?.label || "question",
          defaultItemProps: { label: "New question", inputType: "text" },
        },
        buttonLabel: { type: "text" as const, label: "Button text" },
        note: { type: "textarea" as const, label: "Small line under the button" },
        successHeading: { type: "text" as const, label: "Thank-you heading" },
        successBody: { type: "textarea" as const, label: "Thank-you message" },
        buttonColor: {
          type: "custom" as const,
          label: "Submit button colour (blank = site blue)",
          render: ({ field, onChange, value }) => (
            <ColorField label={field?.label} value={value as string} onChange={onChange} />
          ),
        },
      },
      /**
       * ⛔ THE BAND CANNOT APPLY IN A COLUMN, SO IT LEAVES THE PANEL THERE.
       *
       * LeadForm returns the bare card when `inColumn` is set — a full-width band inside one half
       * of a two-column layout is not a band, it is a coloured rectangle behind half a row. Both
       * the colour and its padding were therefore dead in that mode while staying fully editable,
       * which is the same trap as Card's box controls. Shipped by me tonight; caught by the audit
       * the same evening.
       */
      resolveFields: hideBandInColumn,
      defaultProps: { ...LEADFORM_DEFAULTS, preset: "", formId: "" } as LeadFormBlock,
      /**
       * Copy a preset's questions into THIS block, then forget the preset.
       *
       * `preset` is cleared on the way out, so a saved page never holds a reference to a library
       * form. That is the whole point of copy-on-use: editing the preset later cannot reach this
       * page, deleting it cannot break this page, and two clients sharing a preset can never
       * affect each other. The questions on the page ARE the record.
       *
       * Fetches rather than importing lib/forms: this runs in the browser, and the storage module
       * would drag the database client into the editor bundle.
       */
      resolveData: resolveLeadFormPreset,
      render: ({ source, fields, buttonLabel, note, successHeading, successBody, buttonColor, inColumn, theme, background, paddingTop, paddingBottom, bandPadding, heading, subheading, headingColor, anchor }) => (
        <LeadForm
          // ⚠️ EVERY PROP HAS TO BE LISTED HERE OR IT IS SILENTLY DROPPED. This render destructures
          // explicitly, so `anchor` was set on the block, saved, published — and never reached the
          // component. The id simply did not render and every "Book a Call" kept going nowhere.
          anchor={anchor}
          source={source}
          fields={fields}
          buttonLabel={buttonLabel}
          note={note}
          successHeading={successHeading}
          successBody={successBody}
          buttonColor={buttonColor}
          inColumn={inColumn}
          theme={theme === "dark" ? "dark" : "light"}
          background={background}
          paddingTop={paddingTop}
          paddingBottom={paddingBottom}
          bandPadding={bandPadding}
          heading={heading}
          subheading={subheading}
          headingColor={headingColor}
        />
      ),
    },

    FormStep: {
      label: "Form step (one screen)",
      fields: {
        title: { type: "text" as const, label: "Step heading" },
        content: { type: "slot" as const },
      },
      defaultProps: { title: "New step", content: [] },
      render: ({ title, content: Content }) => (
        <div style={{ border: "1px dashed #cbd5e1", borderRadius: 12, padding: 16, margin: "12px 0", background: "#fff" }}>
          <div style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.12em", color: "#2563eb", marginBottom: 6 }}>
            Form step
          </div>
          <div style={{ fontSize: 18, fontWeight: 700, color: "var(--color-sjc-ink)", marginBottom: 10 }}>{title || "Step"}</div>
          <Content />
        </div>
      ),
    },

    FormQuestion: {
      label: "Question",
      fields: {
        label: { type: "text" as const, label: "Question / label" },
        questionType: {
          type: "select" as const,
          label: "Answer type",
          options: [
            { label: "Short text", value: "text" },
            { label: "Email", value: "email" },
            { label: "Phone", value: "phone" },
            { label: "Single choice (pick one)", value: "choice" },
            { label: "Multiple choice (check all that apply)", value: "multi" },
          ],
        },
        options: {
          type: "array" as const,
          label: "Answer options (single or multiple choice)",
          arrayFields: { text: { type: "text" as const, label: "Option" } },
          getItemSummary: (i: { text?: string }) => i?.text || "option",
          defaultItemProps: { text: "New option" },
        },
        required: {
          type: "radio" as const,
          label: "Required?",
          options: [
            { label: "No", value: false },
            { label: "Yes", value: true },
          ],
        },
      },
      defaultProps: { label: "New question", questionType: "text", options: [], required: true },
      render: ({ label, questionType, options, required }) => {
        const opts = Array.isArray(options) ? options : [];
        const typeLabel =
          questionType === "email" ? "Email" :
          questionType === "phone" ? "Phone" :
          questionType === "choice" ? "Single choice" :
          questionType === "multi" ? "Multiple choice" : "Short text";
        return (
          <div style={{ border: "1px solid var(--color-sjc-line)", borderRadius: 8, padding: "10px 12px", margin: "8px 0", background: "var(--color-sjc-bg-soft)" }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: "var(--color-sjc-ink)" }}>
              {label || "Question"}{required ? " *" : ""}
            </div>
            <div style={{ fontSize: 12, color: "#6b7280", marginTop: 2 }}>{typeLabel}</div>
            {(questionType === "choice" || questionType === "multi") && opts.length > 0 ? (
              <ul style={{ margin: "6px 0 0", paddingLeft: 16, fontSize: 12, color: "#4b5563" }}>
                {opts.map((o, i) => <li key={i}>{o?.text || "—"}</li>)}
              </ul>
            ) : null}
          </div>
        );
      },
    },

    StaffRoster: {
      label: "Staff roster (Chloe in the lineup)",
      fields: {
        businessName: { type: "text" as const, label: "Business name (fictitious example)" },
        rows: {
          type: "array" as const,
          label: "Staff — mark Chloe as the AI row",
          arrayFields: {
            name: { type: "text" as const, label: "Name" },
            email: { type: "text" as const, label: "Email" },
            role: { type: "text" as const, label: "Role" },
            isAI: {
              type: "radio" as const,
              label: "AI employee?",
              options: [
                { label: "No", value: false },
                { label: "Yes (Chloe)", value: true },
              ],
            },
          },
          getItemSummary: (i: { name?: string }) => i?.name || "teammate",
          defaultItemProps: { name: "New teammate", email: "name@acmehealthcare.com", role: "Role", isAI: false },
        },
      },
      defaultProps: STAFFROSTER_DEFAULTS,
      render: ({ businessName, rows }) => {
        const list = Array.isArray(rows) ? rows : [];
        const initials = (n: string) =>
          (n || "?").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
        // The human staff keep a fixed spread of avatar colours on purpose — this block is a
        // mock of somebody's staff list, and real staff lists don't colour-coordinate.
        const palette = ["#2563eb", "#dc2626", "#9333ea", "#0891b2", "#ca8a04"];
        // The AI row is the opposite: it is the ONE row this block exists to point at, so it wears
        // the site's second brand colour and re-skins with everything else.
        //
        // ⚠️ It used to be a hardcoded #22c55e (with a matching green tint and pill), which is how
        // five green dots survived the 2026-08-05 re-skin on a page that had otherwise gone cyan.
        // A colour baked into a COMPONENT is invisible to a route that rewrites saved DATA.
        const aiColor = "var(--color-sjc-secondary)";
        const aiTint = `color-mix(in srgb, ${aiColor} 10%, #fff)`;
        return (
          <div
            style={{
              maxWidth: 720,
              margin: "0 auto",
              border: "1px solid var(--color-sjc-line)",
              borderRadius: 14,
              overflow: "hidden",
              boxShadow: "0 10px 30px rgba(0,0,0,.08)",
              background: "#fff",
              fontFamily: "var(--font-sans)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "14px 18px",
                borderBottom: "1px solid #eef0f3",
                background: "#f8fafc",
              }}
            >
              <span style={{ fontWeight: 700, fontSize: 15, color: "var(--color-sjc-ink)" }}>{businessName || "My Staff"}</span>
              <span style={{ fontSize: 12, fontWeight: 600, color: "#6b7280" }}>My Staff</span>
            </div>
            <div>
              {list.map((r, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                    padding: "14px 18px",
                    borderTop: i ? "1px solid #f1f3f5" : "none",
                    background: r.isAI ? aiTint : "#fff",
                  }}
                >
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: "50%",
                      flex: "0 0 auto",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#fff",
                      fontWeight: 700,
                      fontSize: 14,
                      background: r.isAI ? aiColor : palette[i % palette.length],
                    }}
                  >
                    {initials(r.name)}
                  </div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <span style={{ fontWeight: 700, color: "var(--color-sjc-ink)", fontSize: 15 }}>{r.name}</span>
                      {r.isAI && (
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            color: `color-mix(in srgb, ${aiColor} 75%, #000)`,
                            background: `color-mix(in srgb, ${aiColor} 18%, #fff)`,
                            border: `1px solid color-mix(in srgb, ${aiColor} 35%, #fff)`,
                            borderRadius: 999,
                            padding: "2px 8px",
                          }}
                        >
                          AI EMPLOYEE
                        </span>
                      )}
                    </div>
                    <div
                      style={{
                        color: "#6b7280",
                        fontSize: 13,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {r.email}
                    </div>
                  </div>
                  <div style={{ flex: "0 0 auto", textAlign: "right", color: "#374151", fontSize: 13, fontWeight: 600 }}>
                    {r.role}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      },
    },

    SiteFooter: {
      label: "Site footer",
      fields: {
        blurb: { type: "textarea" as const, label: "Bio blurb (who you are, brief)" },
        links: {
          type: "array" as const,
          label: "Footer links (add / delete)",
          arrayFields: {
            label: { type: "text" as const, label: "Label" },
            target: { type: "text" as const, label: "Links to — a page (/about) or a section (/#services)" },
            newTab: OPENS_IN_FIELD,
          },
          getItemSummary: (i: { label?: string }) => i?.label || "link",
          defaultItemProps: { label: "New link", target: "/" },
        },
        // Titled columns — "Services", "Company". Every bought design's footer has three or four
        // and this one had exactly one, headed "More", so reproducing a design meant dumping
        // fifteen links into a column nobody reads. Empty by default: with no groups the footer
        // renders exactly as before.
        groups: {
          type: "array" as const,
          label: "Link columns (blank = just the one 'More' list)",
          getItemSummary: (i: { heading?: string }) => i?.heading || "column",
          defaultItemProps: { heading: "Services", links: [{ label: "New link", target: "/" }] },
          arrayFields: {
            heading: { type: "text" as const, label: "Column heading" },
            links: {
              type: "array" as const,
              label: "Links in this column",
              getItemSummary: (i: { label?: string }) => i?.label || "link",
              defaultItemProps: { label: "New link", target: "/", note: "" },
              arrayFields: {
                label: { type: "text" as const, label: "Label" },
                target: { type: "text" as const, label: "Links to — a page (/about) or a section (/#services)" },
            newTab: OPENS_IN_FIELD,
                // Same field the nav's links carry. A footer column has room to say what a link
                // MEANS, which is the difference between listing four divisions and teaching them.
                note: { type: "text" as const, label: "One line under it (blank = hide)" },
              },
            },
          },
        },
        phone: { type: "text" as const, label: "Phone — raw for Call/Text (e.g. +12108514906)" },
        phoneDisplay: { type: "text" as const, label: "Phone — display (e.g. (210) 851-4906)" },
        email: { type: "text" as const, label: "Email" },
        privacyUrl: { type: "text" as const, label: "Privacy Policy URL" },
        tosUrl: { type: "text" as const, label: "Terms of Service URL" },
        copyright: { type: "text" as const, label: "Copyright line" },
        // Same story as the header — blank keeps SJC's look, set them for a client build.
        background: {
          type: "custom" as const,
          label: "Footer band colour (blank = SJC near-black)",
          render: ({ field, onChange, value }) => (
            <ColorField label={field?.label} value={value as string} onChange={onChange} />
          ),
        },
        foreground: {
          type: "custom" as const,
          label: "Footer text colour (blank = white)",
          render: ({ field, onChange, value }) => (
            <ColorField label={field?.label} value={value as string} onChange={onChange} />
          ),
        },
        brandName: { type: "text" as const, label: "Business name (blank = Steven James Consulting)" },
        // Same wording as the header's field on purpose — one mark, two places, and they should
        // read identically in the builder or they get set to different things.
        brandStyle: {
          type: "radio" as const,
          label: "Brand mark",
          options: [
            { label: "Logo / icon + name", value: "" },
            { label: "Typeset wordmark (serif, two lines)", value: "wordmark" },
          ],
        },
        brandLine2: { type: "text" as const, label: "Second line under the name (wordmark only)" },
        brandLine2Color: {
          type: "custom" as const,
          label: "Second line colour (blank = matches the name)",
          render: ({ field, onChange, value }) => (
            <ColorField label={field?.label} value={value as string} onChange={onChange} />
          ),
        },
        // ⛔ ON SCREEN, NOT IN CODE — the same rule contactWidth below was created under. A value
        // only a developer can reach costs a build, a deploy and a publish to change a word's
        // colour. These are what make the footer's name match the header's two-tone mark.
        brandAccentWord: {
          type: "text" as const,
          label: "Last word in the accent colour — e.g. Consulting (blank = one colour)",
        },
        brandAccentColor: {
          type: "custom" as const,
          label: "That word's colour (blank = the brand blue)",
          render: ({ field, onChange, value }) => (
            <ColorField label={field?.label} value={value as string} onChange={onChange} />
          ),
        },
        buttonStyle: {
          type: "radio" as const,
          label: "Contact buttons",
          options: [
            { label: "Solid brand fill", value: "" },
            { label: "Outlined pills", value: "outline" },
          ],
        },
        // ⚠️ ONLY BITES ON A FOOTER WITH NO LINK COLUMNS — the label says so rather than leaving it
        // to be discovered by picking it and seeing nothing change.
        contactLayout: {
          type: "radio" as const,
          label: "Contact buttons layout (no link columns)",
          options: [
            { label: "Stacked", value: "" },
            { label: "Side by side — call · text · email", value: "row" },
          ],
        },
        // ⛔ THE BAND'S DEPTH, ON SCREEN. Was `py-14` in code — 56px that Steven could not reach on
        // the very footer he had just stripped to one row to make it shallow.
        paddingTop: {
          type: "custom" as const,
          label: "Space above (− / +)",
          render: ({ onChange, value }) => (
            <SizeStepper label={"Space above"} value={value as number} onChange={onChange} fallback={56} step={8} min={0} />
          ),
        },
        paddingBottom: {
          type: "custom" as const,
          label: "Space below (− / +)",
          render: ({ onChange, value }) => (
            <SizeStepper label={"Space below"} value={value as number} onChange={onChange} fallback={56} step={8} min={0} />
          ),
        },
        legalGap: {
          type: "custom" as const,
          label: "Gap above the copyright line (− / +)",
          render: ({ onChange, value }) => (
            <SizeStepper label={"Gap above the copyright line"} value={value as number} onChange={onChange} fallback={48} step={8} min={0} />
          ),
        },
        // Same four contact controls the header block has, so the two cannot say different things.
        // ⛔ ONE EDIT INSTEAD OF TWO. On, the footer renders the HEADER's link groups — same
        // labels, same descriptions, same column headings — so the menu becomes the single place
        // those links are maintained. ⚠️ The builder canvas still shows the footer's own stored
        // groups; only the live page mirrors.
        mirrorHeaderLinks: {
          type: "radio" as const,
          label: "Footer links",
          options: [
            { label: "Its own links (default)", value: false },
            { label: "Mirror the header's menu", value: true },
          ],
        },
        bookHref: { type: "text" as const, label: "Book button links to (blank = hide the button)" },
        bookLabel: { type: "text" as const, label: "Book button label" },
        bookIcon: { type: "text" as const, label: "Book icon — image URL" },
        iconCall: { type: "text" as const, label: "Call icon — image URL" },
        iconText: { type: "text" as const, label: "Text icon — image URL" },
        iconEmail: { type: "text" as const, label: "Email icon — image URL" },
        // ⛔ THE TWO GEOMETRY DIALS THAT ESCAPED CODE. Every footer width change cost a build, a
        // push, a deploy and a publish for a number that takes five seconds to click. Steppers,
        // not text boxes — Steven asked to CLICK between 50 and 70, not type it.
        contactWidth: {
          type: "custom" as const,
          label: "Contact column width, desktop (− / +)",
          render: ({ onChange, value }) => (
            <SizeStepper label={"Contact column width, desktop"} value={value as number} onChange={onChange} fallback={300} step={20} min={180} />
          ),
        },
        buttonWidthMobile: {
          type: "custom" as const,
          label: "Button width on mobile, % (− / +)",
          render: ({ onChange, value }) => (
            <SizeStepper label={"Button width on mobile, %"} value={value as number} onChange={onChange} fallback={50} step={5} min={25} unit="%" />
          ),
        },
        showLogo: {
          type: "radio" as const,
          label: "SJC logo",
          options: [
            { label: "Show", value: true },
            { label: "Hide (client site)", value: false },
          ],
        },
      },
      defaultProps: FOOTER_DEFAULTS,
      render: ({ blurb, links, groups, phone, phoneDisplay, email, privacyUrl, tosUrl, copyright, background, foreground, brandName, showLogo, brandStyle, brandLine2, brandLine2Color, brandAccentWord, brandAccentColor, buttonStyle, contactLayout, paddingTop, paddingBottom, legalGap, iconCall, iconText, iconEmail, bookHref, bookLabel, bookIcon, contactWidth, buttonWidthMobile }) => (
        <FooterView
          blurb={blurb}
          links={links}
          groups={groups}
          phone={phone}
          phoneDisplay={phoneDisplay}
          email={email}
          privacyUrl={privacyUrl}
          tosUrl={tosUrl}
          copyright={copyright}
          background={background}
          foreground={foreground}
          brandName={brandName}
          showLogo={showLogo}
          brandStyle={brandStyle}
          brandLine2={brandLine2}
          brandLine2Color={brandLine2Color}
          brandAccentWord={brandAccentWord}
          brandAccentColor={brandAccentColor}
          buttonStyle={buttonStyle}
          contactLayout={contactLayout}
          paddingTop={paddingTop}
          paddingBottom={paddingBottom}
          legalGap={legalGap}
          iconCall={iconCall}
          iconText={iconText}
          iconEmail={iconEmail}
          bookHref={bookHref}
          bookLabel={bookLabel}
          bookIcon={bookIcon}
          contactWidth={contactWidth}
          buttonWidthMobile={buttonWidthMobile}
        />
      ),
    },

    SiteHeader: {
      label: "Site header / nav",
      fields: {
        // ⛔ THE SHAPE DECISION, AND IT COMES FIRST. A link bar has a hard ceiling — its
        // breakpoint moved three times in one evening purely because labels got longer. The menu
        // button has none, and it is the only shape with room to show what a link MEANS.
        menuMode: {
          type: "radio" as const,
          label: "Navigation style",
          options: [
            { label: "Links across the top", value: "bar" },
            { label: "Menu button (every width)", value: "menu" },
          ],
        },
        brandName: { type: "text" as const, label: "Business name" },
        // ⛔ THE MARK IS A SHAPE DECISION, LIKE menuMode — not a colour tweak. Hiding the logo
        // does not produce a wordmark; the serif and the tracking do.
        brandStyle: {
          type: "radio" as const,
          label: "Brand mark",
          options: [
            { label: "Logo / icon + name", value: "" },
            { label: "Typeset wordmark (serif, two lines)", value: "wordmark" },
          ],
        },
        brandLine2: { type: "text" as const, label: "Second line under the name (wordmark only)" },
        brandLine2Color: {
          type: "custom" as const,
          label: "Second line colour (blank = matches the name)",
          render: ({ field, onChange, value }) => (
            <ColorField label={field?.label} value={value as string} onChange={onChange} />
          ),
        },
        // ⛔ THE FOOTER HAS THESE AND THE HEADER DID NOT, while the comment above the footer
        // block claimed the two marks are kept identical. Same labels, same behaviour, both ends.
        brandAccentWord: {
          type: "text" as const,
          label: "Last word in the accent colour — e.g. Consulting (blank = one colour)",
        },
        brandAccentColor: {
          ...COLOR_FIELD,
          label: "That word's colour (blank = the brand blue)",
        },
        brandHref: {
          type: "text" as const,
          label: "Logo + name links to (\"/\" for home; on a sales page, that page's own URL)",
        },
        brandSize: {
          type: "custom" as const,
          label: "Business name size (− / +)",
          render: ({ onChange, value }) => (
            <SizeStepper label={"Business name size"} value={value as number} onChange={onChange} fallback={16} step={1} min={12} />
          ),
        },
        tagline: { type: "text" as const, label: "Centre tagline (who you are)" },
        taglineColor: { ...NAV_COLOR_FIELD, label: "Tagline colour" },
        taglineSize: {
          type: "custom" as const,
          label: "Tagline size (− / +)",
          render: ({ onChange, value }) => (
            <SizeStepper label={"Tagline size"} value={value as number} onChange={onChange} fallback={18} step={1} min={10} />
          ),
        },
        links: {
          type: "array" as const,
          label: "Nav links (add / delete pages or #sections)",
          arrayFields: {
            label: { type: "text" as const, label: "Label" },
            target: { type: "text" as const, label: "Links to (a page like /about, or a homepage section like /#at-work)" },
            fontSize: {
              type: "custom" as const,
              label: "Size (− / +)",
              render: ({ onChange, value }) => (
                <SizeStepper label={"Size"} value={value as number} onChange={onChange} fallback={14} step={1} min={10} />
              ),
            },
            color: { ...NAV_COLOR_FIELD, label: "Colour" },
            newTab: { ...OPENS_IN_FIELD },
            // Menu style only — a bar has nowhere to put either of these.
            note: { type: "text" as const, label: "One line under it (menu style only)" },
            group: { type: "text" as const, label: "Column heading it sits under (menu style only)" },
          },
          getItemSummary: (i: { label?: string }) => i?.label || "link",
          defaultItemProps: { label: "New link", target: "/", fontSize: 14, color: "white", newTab: false, note: "", group: "" },
        },
        ctaLabel: { type: "text" as const, label: "Button label (leave blank to hide)" },
        ctaHref: { type: "text" as const, label: "Button links to" },
        ctaNewTab: { ...OPENS_IN_FIELD },
        // ⛔ INSIDE THE MENU, NEVER IN THE BAR. Nobody phones before they know who you are, and a
        // number in the bar is the first thing to break on a narrow screen.
        menuPhone: { type: "text" as const, label: "Phone in the menu (blank = hide)" },
        menuPhoneDisplay: { type: "text" as const, label: "Phone, as written" },
        // Feeds the menu's "Click to Email" button — the same component the footer uses.
        menuEmail: { type: "text" as const, label: "Email in the menu (blank = hide)" },
        // ⛔ ARTWORK FOR THE MENU TILES — blank falls back to the drawn glyph. Fields rather
        // than code so Steven can swap them per site without a deploy, and so a client build
        // never inherits SJC's icons by default.
        ctaIcon: { type: "text" as const, label: "Book button icon — image URL (blank = drawn icon)" },
        menuIconCall: { type: "text" as const, label: "Call icon — image URL" },
        menuIconText: { type: "text" as const, label: "Text icon — image URL" },
        menuIconEmail: { type: "text" as const, label: "Email icon — image URL" },
        // Pairs with the footer block's own width stepper. Separate numbers on purpose — the
        // menu's buttons are alone on the screen at that width, the footer's are not.
        menuButtonWidthMobile: {
          type: "custom" as const,
          label: "Button width on mobile, % (− / +)",
          render: ({ onChange, value }) => (
            <SizeStepper label={"Button width on mobile, %"} value={value as number} onChange={onChange} fallback={70} step={5} min={25} unit="%" />
          ),
        },
        // ── WHOSE SITE IS THIS ────────────────────────────────────────────────────────────
        // Blank = SJC's own look. Set these on a client build so their header isn't wearing
        // our navy. Existing nav documents have none of them saved, so they render unchanged.
        background: {
          type: "custom" as const,
          label: "Header band colour (blank = SJC navy)",
          render: ({ field, onChange, value }) => (
            <ColorField label={field?.label} value={value as string} onChange={onChange} />
          ),
        },
        foreground: {
          type: "custom" as const,
          label: "Header text colour (blank = white)",
          render: ({ field, onChange, value }) => (
            <ColorField label={field?.label} value={value as string} onChange={onChange} />
          ),
        },
        showLogo: {
          type: "radio" as const,
          label: "SJC logo",
          options: [
            { label: "Show", value: true },
            { label: "Hide (client site)", value: false },
          ],
        },
        ctaColor: {
          type: "custom" as const,
          label: "Button colour (blank = SJC blue)",
          render: ({ field, onChange, value }) => (
            <ColorField label={field?.label} value={value as string} onChange={onChange} />
          ),
        },
        brandIcon: { type: "select" as const, label: "Mark beside the name (client sites)", options: ICON_OPTIONS },
        brandIconColor: {
          type: "custom" as const,
          label: "Mark colour",
          render: ({ field, onChange, value }) => (
            <ColorField label={field?.label} value={value as string} onChange={onChange} />
          ),
        },
        // Set it to the hero's grid colour and the bar stops reading as a separate rectangle
        // sitting on top of the page.
        bandGrid: {
          type: "custom" as const,
          label: "Grid overlay on the header band (blank = none)",
          render: ({ field, onChange, value }) => (
            <ColorField label={field?.label} value={value as string} onChange={onChange} />
          ),
        },
      },
      defaultProps: NAV_DEFAULTS,
      render: ({ brandName, brandHref, brandSize, tagline, taglineColor, taglineSize, links, ctaLabel, ctaHref, ctaNewTab, background, foreground, showLogo, ctaColor, brandIcon, brandIconColor, menuMode, menuPhone, menuPhoneDisplay, menuEmail, ctaIcon, menuIconCall, menuIconText, menuIconEmail, menuButtonWidthMobile, brandStyle, brandLine2, brandLine2Color, brandAccentWord, brandAccentColor, bandGrid }) => (
        <NavView
          brandStyle={brandStyle}
          brandLine2={brandLine2}
          brandLine2Color={brandLine2Color}
          brandAccentWord={brandAccentWord}
          brandAccentColor={brandAccentColor}
          bandGrid={bandGrid}
          menuMode={menuMode}
          menuPhone={menuPhone}
          menuPhoneDisplay={menuPhoneDisplay}
          menuEmail={menuEmail}
          ctaIcon={ctaIcon}
          menuIconCall={menuIconCall}
          menuIconText={menuIconText}
          menuIconEmail={menuIconEmail}
          menuButtonWidthMobile={menuButtonWidthMobile}
          brandName={brandName}
          brandHref={brandHref}
          brandSize={brandSize}
          tagline={tagline}
          taglineColor={taglineColor}
          taglineSize={taglineSize}
          links={links}
          ctaLabel={ctaLabel}
          ctaHref={ctaHref}
          ctaNewTab={ctaNewTab}
          background={background}
          foreground={foreground}
          showLogo={showLogo}
          ctaColor={ctaColor}
          brandIcon={brandIcon}
          brandIconColor={brandIconColor}
        />
      ),
    },

    Section: {
      label: "Section (band)",
      fields: {
        background: { ...BG_FIELD, label: "Background" },
        maxWidth: { ...WIDTH_FIELD, label: "Content width" },
        paddingTop: {
          type: "custom" as const,
          label: "Space above (− / +)",
          render: ({ onChange, value }) => (
            <SizeStepper value={value as number} onChange={onChange as (v: number | null) => void} fallback={64} step={8} min={0} />
          ),
        },
        paddingBottom: {
          type: "custom" as const,
          label: "Space below (− / +)",
          render: ({ onChange, value }) => (
            <SizeStepper value={value as number} onChange={onChange as (v: number | null) => void} fallback={64} step={8} min={0} />
          ),
        },
        // ── The three things a bought design does to a band that we couldn't say before.
        // All blank/off by default, so every Section already saved renders byte-identical.
        gradientTo: {
          type: "custom" as const,
          label: "Fade to (blank = flat colour)",
          render: ({ field, onChange, value }) => (
            <ColorField label={field?.label} value={value as string} onChange={onChange} />
          ),
        },
        gradientAngle: {
          type: "custom" as const,
          label: "Fade direction (degrees)",
          render: ({ onChange, value }) => (
            <SizeStepper label={"Fade direction (degrees)"} value={value as number} onChange={onChange} fallback={135} step={15} min={0} unit="°" />
          ),
        },
        // Soft colour washes bleeding in from the corners. Blank = off, which is what every
        // existing Section has saved, so nothing already built changes.
        decor: {
          type: "custom" as const,
          label: "Corner glow (blank = none)",
          render: ({ field, onChange, value }) => (
            <ColorField label={field?.label} value={value as string} onChange={onChange} />
          ),
        },
        // Faint graph-paper overlay. Reads as "technical" and is most of why a dark band in a
        // generated design doesn't look like a flat rectangle.
        grid: {
          type: "custom" as const,
          label: "Grid overlay (blank = none)",
          render: ({ field, onChange, value }) => (
            <ColorField label={field?.label} value={value as string} onChange={onChange} />
          ),
        },
        // ── Background photo. The single most-used control in every competing builder (Wix,
        // Squarespace, Webflow, GHL) and, until now, missing here entirely. Blank = no photo,
        // so every Section already saved renders byte-identical — same rule as gradientTo/decor/grid.
        bgImage: {
          type: "custom" as const,
          label: "Background photo (blank = none)",
          render: ({ onChange, value }) => (
            <ImageUpload value={(value as string) || ""} onChange={onChange} />
          ),
        },
        // ⚠️ NOT OPTIONAL POLISH. White (or dark) text sat straight on top of an arbitrary photo is
        // unreadable, and that's exactly the failure mode of a builder that ships a photo field
        // without a scrim. Defaults to 45 so the FIRST photo someone drops in already reads —
        // nobody has to discover this control before their hero looks broken.
        bgOverlay: {
          type: "custom" as const,
          label: "Darken photo for readability, 0–90%",
          render: ({ onChange, value }) => (
            <SizeStepper label={"Darken photo for readability, 0–90%"} value={value as number} onChange={onChange} fallback={45} step={5} min={0} unit="%" />
          ),
        },
        // Same 9-position vocabulary as the Image block's "Keep in view" field, verbatim — one
        // language for "what stays in view" across the whole builder, not a second one invented here.
        bgFocus: {
          type: "select" as const,
          label: "Photo focus — what stays in view",
          options: [
            { label: "Centre", value: "center" },
            { label: "Top", value: "top" },
            { label: "Bottom", value: "bottom" },
            { label: "Left", value: "left" },
            { label: "Right", value: "right" },
            { label: "Top left", value: "left top" },
            { label: "Top right", value: "right top" },
            { label: "Bottom left", value: "left bottom" },
            { label: "Bottom right", value: "right bottom" },
          ],
        },
        content: { type: "slot" as const },
      },
      defaultProps: { background: "white", maxWidth: "48rem", paddingTop: 64, paddingBottom: 64, decor: "", grid: "", gradientTo: "", gradientAngle: 135, bgImage: "", bgOverlay: 45, bgFocus: "center", content: [] },
      render: ({ id, background, maxWidth, paddingTop, paddingBottom, decor, grid, gradientTo, gradientAngle, bgImage, bgOverlay, bgFocus, content: Content }) => {
        // ⛔ MUST NOT OVERWRITE THE EXISTING GRADIENT. `backgroundImage` is a single CSS property —
        // setting it to `url(photo)` here would silently replace `linear-gradient(...)` whenever
        // both are present, instead of erroring, so the bug would only show up as "my gradient
        // disappeared" on whichever band someone happened to add a photo to first.
        //
        // CSS multiple backgrounds solve this: comma-separate layers in ONE backgroundImage, and
        // the FIRST-listed layer paints on TOP. So the gradient (if set) stays layer one — visibly
        // on top of the photo, same as the brief asks — the darkening scrim sits under that, and
        // the photo itself is the bottom layer. background-size/position are comma-lists too, and
        // must line up index-for-index with the layers, or the browser applies them to the wrong one.
        const layers: string[] = [];
        const sizes: string[] = [];
        const positions: string[] = [];
        if (gradientTo) {
          layers.push(
            `linear-gradient(${typeof gradientAngle === "number" ? gradientAngle : 135}deg, ${resolveColor(background)} 0%, ${resolveColor(gradientTo)} 100%)`
          );
          sizes.push("auto");
          positions.push("0 0");
        }
        if (bgImage) {
          // 0–90, clamped here rather than in the stepper (it has no hard max) — a typed 250 must
          // not flip the scrim past "fully black" and hide the photo it exists to make readable.
          const scrim = Math.min(90, Math.max(0, typeof bgOverlay === "number" ? bgOverlay : 45));
          if (scrim > 0) {
            layers.push(`linear-gradient(rgba(0,0,0,${scrim / 100}), rgba(0,0,0,${scrim / 100}))`);
            sizes.push("auto");
            positions.push("0 0");
          }
          layers.push(`url(${bgImage})`);
          sizes.push("cover");
          positions.push(bgFocus || "center");
        }
        const style: React.CSSProperties = layers.length
          ? {
              backgroundImage: layers.join(", "),
              backgroundSize: sizes.join(", "),
              backgroundPosition: positions.join(", "),
              backgroundRepeat: "no-repeat",
              // Fallback paint for any sliver the layers don't cover — matches the flat-colour
              // path exactly when there's no photo or gradient at all.
              backgroundColor: resolveColor(background),
              // ⚠️ NOT background-attachment: fixed. That's the usual "parallax hero" trick and
              // it's broken on iOS Safari (the layer detaches from the section and pins to the
              // viewport instead), so every phone visitor — most of them — would see it break.
            }
          : { backgroundColor: resolveColor(background) };
        return (
        <section
          id={typeof id === "string" ? id : undefined}
          style={style}
          className={`w-full scroll-mt-20${decor || grid ? " relative overflow-hidden" : ""}`}
        >
          {grid ? (
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundImage: `linear-gradient(${resolveColor(grid)} 1px, transparent 1px), linear-gradient(90deg, ${resolveColor(grid)} 1px, transparent 1px)`,
                backgroundSize: "60px 60px",
                opacity: 0.07,
              }}
            />
          ) : null}
          {/* Two large blurred circles, opposite corners, pointer-events-none so they can never
              swallow a click on anything sitting above them. */}
          {decor ? (
            <>
              <div
                aria-hidden
                className="pointer-events-none absolute -right-32 -top-32 h-[36rem] w-[36rem] rounded-full blur-3xl"
                style={{ background: resolveColor(decor), opacity: 0.12 }}
              />
              <div
                aria-hidden
                className="pointer-events-none absolute -bottom-40 -left-40 h-[28rem] w-[28rem] rounded-full blur-3xl"
                style={{ background: resolveColor(decor), opacity: 0.08 }}
              />
            </>
          ) : null}
          <div
            // ⚠️ `px-6` IS DROPPED ONLY AT FULL BLEED. Every other width keeps it — a reading
            // column hard against a phone's edge is unreadable, and that gutter is the difference.
            className={`mx-auto${maxWidth === "none" ? "" : " px-6"}${decor || grid ? " relative z-10" : ""}`}
            style={{
              // Existing pages have no maxWidth saved — fall back to the old max-w-3xl so nothing shifts.
              maxWidth: maxWidth === "none" ? undefined : maxWidth || "48rem",
              paddingTop: `${typeof paddingTop === "number" ? paddingTop : 64}px`,
              paddingBottom: `${typeof paddingBottom === "number" ? paddingBottom : 64}px`,
            }}
          >
            <Content />
          </div>
        </section>
        );
      },
    },

    /**
     * THE SIX SYSTEMS, WITH THIS PAGE'S ONE LIT UP.
     *
     * ⛔ WHY IT IS A COMPONENT AND NOT SIX HAND-BUILT SECTIONS. Six copies of the same markup is
     * six places to forget when a system is renamed, repriced or reordered. The list lives once,
     * below, and every page reads it. Adding a seventh system is one line here.
     *
     * ⚠️ NO "SYSTEM 2 OF 6" NUMBERING, DELIBERATELY. Numbering reads as a checkout wizard and
     * asserts an order the buyer does not have to follow - most clients start with one system.
     * The strip shows membership, which is the thing a visitor is missing, without implying steps.
     *
     * ⭐ AI IMPLEMENTATION IS RENDERED APART FROM THE OTHER SIX, because it is not a peer. It is
     * the layer that connects them, the copy has said so for weeks, and until now the layout
     * argued the opposite by drawing it as a sixth identical box.
     */
    SystemStrip: {
      label: "Six systems strip (this page highlighted)",
      fields: {
        current: {
          type: "select" as const,
          label: "Which system is this page?",
          options: [
            { label: "(none highlighted)", value: "" },
            ...SIX_SYSTEMS.map((x) => ({ label: x.name, value: x.slug })),
          ],
        },
        intro: { type: "textarea" as const, label: "Line above the strip" },
        onDark: {
          type: "radio" as const,
          label: "Sits on",
          options: [
            { label: "A light band", value: false },
            { label: "A dark band", value: true },
          ],
        },
        spaceAbove: {
          type: "custom" as const,
          label: "Space above (− / +)",
          render: ({ onChange, value }) => (
            <SizeStepper value={value as number} onChange={onChange as (v: number | null) => void} fallback={40} step={8} min={0} />
          ),
        },
        spaceBelow: {
          type: "custom" as const,
          label: "Space below (− / +)",
          render: ({ onChange, value }) => (
            <SizeStepper value={value as number} onChange={onChange as (v: number | null) => void} fallback={40} step={8} min={0} />
          ),
        },
      },
      defaultProps: {
        current: "",
        intro: "This is one of six systems we build. They are designed to connect, so a follower is never dropped between them.",
        onDark: false,
        spaceAbove: 40,
        spaceBelow: 40,
      },
      render: ({ current, intro, onDark, spaceAbove, spaceBelow }) => {
        const ink = onDark ? "#ffffff" : "#0A0E27";
        // ⛔ BLACK ON A LIGHT PAGE, NEVER GREY. Steven, 2026-09-02: "I hate grey font. It blends into
        // the background too much." This drives BOTH the intro paragraph and each card's line.
        const body = onDark ? "rgba(255,255,255,.82)" : "#0A0E27";
        const systems = SIX_SYSTEMS.filter((x) => x.slug !== "/ai-implementation");
        const layer = SIX_SYSTEMS.find((x) => x.slug === "/ai-implementation")!;
        // ⛔ THE LAYER IS NOT ONE OF THE SIX, SO IT IS NOT SKINNED LIKE THEM.
        // Same livery as the menu pill and the home hero: gold NAME, green tagline, green hairline.
        // → the-ai-implementation-pill-is-one-object
        // ⚠️ It carries a DARK ground here even though the hero's version is transparent. The rule is
        // "fill is for floating": the hero sits on a fixed dark gradient and needs none, this strip
        // sits on a LIGHT page, and gold on near-white is unreadable. The capsule supplies the ground
        // the gold needs — the same reason the menu pill is filled over Steven's photo.
        const GOLD = "#ffd700", GREEN = "#85bb65", LAYER_BG = "#0A0E27";
        const chip = (x: { slug: string; name: string; sub: string; line: string }, wide: boolean, n?: number) => {
          // ⛔ THE CARD FOR THE PAGE YOU ARE ON IS NOT A DIFFERENT COLOUR ANY MORE (Steven, 2026-09-18):
          // "Obviously, they need to be the same color. I don't know why number six is a different
          // color." The blue fill was a you-are-here marker; he read it as one card being wrong. All
          // six wear one skin. `isCurrent` survives only as aria-current, which costs nothing to look at.
          const isCurrent = x.slug === current;
          const on = false;
          const layer = wide;
          return (
            <a
              key={x.slug}
              href={x.slug}
              aria-current={isCurrent ? "page" : undefined}
              className={`sjc-sys-card${layer ? " sjc-sys-card--layer" : ""}${on ? " sjc-sys-card--active" : ""}${onDark ? " sjc-sys-card--dark" : ""}`}
              style={{
                display: "block",
                flex: wide ? "1 1 100%" : "1 1 190px",
                minWidth: 0,
                textDecoration: "none",
                padding: "14px 16px",
                borderRadius: "14px",
                // ⛔ THE RESTING CARD IS NEVER WHITE ON A LIGHT PAGE — it disappears into the page and only
                // the ACTIVE card is visible, which reads as four broken cards. Steven, 2026-09-02.
                // A soft tint of the same blue the active card uses, so the set reads as one family.
                background: layer ? LAYER_BG : on ? "#3b7fb8" : onDark ? "rgba(255,255,255,.06)" : "#E8EFF7",
                // 2px on the layer only — at 1px the green read as a faint outline against the dark ground.
                border: `2px solid ${layer ? GREEN : on ? "#5599cc" : onDark ? "#ffffff" : "rgba(10,14,39,.45)"}`,
                // ⛔ THE GREEN NEEDS A DARK NEIGHBOUR ON BOTH SIDES OR IT GOES MUDDY.
                // #85bb65 is mid-tone: in the menu it sits dark-card / green / dark-panel and reads
                // crisp because it is the lightest thing there. On a LIGHT page it lands between
                // near-black and near-white and has weak contrast against both at once — Steven,
                // 2026-09-03: "the green and the white are kind of blending together."
                // So the card carries its own navy ring OUTSIDE the green, rebuilding the menu's
                // dark/green/dark sandwich. Thickening the line does not fix it; changing what is
                // NEXT to it does.
                boxShadow: layer
                  ? `0 0 0 3px ${LAYER_BG}`  // 3px, not 5 — enough dark to frame the green without the card reading as a slab
                  : on ? "none" : "0 1px 3px rgba(10,14,39,.06)",
              }}
            >
              {/* ⭐ NUMBERED LIKE EVERYWHERE ELSE (Steven, 2026-09-18): "since we're numbering everything,
                  we should number the feature cards. So everywhere has the same aesthetics." Same disc
                  as the home list, the home cards, the menu and each hero pill. The layer gets none -
                  it is not one of the six. */}
              <span style={{ display: "flex", alignItems: "flex-start", gap: "10px", fontWeight: 700, fontSize: "16px", lineHeight: 1.25, color: layer ? GOLD : on ? "#ffffff" : ink }}>
                {n ? (
                  <span aria-hidden="true" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "1.5em", height: "1.5em", borderRadius: "9999px", background: "var(--accent3-color,#2f7ee6)", color: "#fff", fontWeight: 700, fontSize: ".9em", lineHeight: 1, flex: "none", marginTop: "-.05em" }}>{n}</span>
                ) : null}
                <span>{x.name}</span>
              </span>
              {x.sub ? <span style={{ display: "block", marginTop: "4px", fontSize: "12px", fontWeight: 600, letterSpacing: ".04em", textTransform: "uppercase", color: body, opacity: 0.7 }}>{x.sub}</span> : null}
              <span style={{ display: "block", marginTop: "6px", fontSize: "15px", lineHeight: 1.4, color: layer ? GREEN : on ? "#E9F1F8" : body }}>
                {x.line}
              </span>
              {/* ⭐ WORDS, NOT JUST A GLYPH. Steven, 2026-09-03: *"the arrow's not doing the work."*
                  A bare arrow trailing a sentence reads as punctuation; a labelled link reads as a
                  link. "Learn more" over "See how it works" because these cards are narrow and four
                  words wrap — two fit on every card at every width, and the phrase then matches the
                  big cards on the home page so a visitor learns ONE affordance for the whole site.
                  aria-hidden on the glyph only: the words carry the meaning. */}
              <span className="sjc-sys-cta">
                Learn more <span className="sjc-sys-arrow" aria-hidden="true">&#8594;</span>
              </span>
            </a>
          );
        };
        return (
          <div style={{ paddingTop: `${spaceAbove ?? 40}px`, paddingBottom: `${spaceBelow ?? 40}px` }}>
            {intro ? (
              <p style={{ margin: "0 0 16px", fontSize: "16px", lineHeight: 1.5, color: body, maxWidth: "56rem" }}>{intro}</p>
            ) : null}
            {/* ⭐ SIX CARDS, ONE SIZE (Steven, 2026-09-18): three columns on a laptop, two on a phone, so the
                sixth never stretches into a wide row of its own. The grid lives in globals.css
                (.sjc-sys-grid) because an inline style cannot carry a media query. */}
            <div className="sjc-sys-grid">{systems.map((x, i) => chip(x, false, i + 1))}</div>
            <div style={{ display: "flex", marginTop: "12px" }}>{chip(layer, true)}</div>
          </div>
        );
      },
    },

    Spacer: {
      label: "Spacer (vertical gap)",
      fields: {
        height: {
          type: "custom" as const,
          label: "Height (− / +)",
          render: ({ onChange, value }) => (
            <SizeStepper label={"Height"} value={value as number} onChange={onChange} fallback={32} step={8} min={0} />
          ),
        },
      },
      defaultProps: { height: 32 },
      render: ({ height }) => (
        <div style={{ height: `${typeof height === "number" ? height : 32}px` }} aria-hidden />
      ),
    },

    /**
     * A booking widget — a Google Calendar appointment schedule, embedded.
     *
     * ── WHY THIS IS NOT THE Video BLOCK ───────────────────────────────────────────────────────
     * Video forces a 16:9 box. A booking widget is tall and narrow; squeezed into 16:9 the time
     * slots end up behind an inner scrollbar, which on a phone reads as a broken page. And the
     * phone is the case that matters — this link gets TEXTED.
     *
     * ⚠️ THE URL HAS TO CARRY `gv=true`, AND THAT IS THE ONE THING THAT GOES WRONG. Google's share
     * dialog hands you a link WITHOUT it; that link renders a whole calendar UI instead of the
     * booking widget, and it looks plausible enough to ship. So this appends it rather than
     * trusting the paste.
     */
    Booking: {
      label: "Booking calendar (Cal.com or Google)",
      fields: {
        src: {
          type: "text" as const,
          label: "Schedule URL — Cal.com event link, or a Google appointment schedule",
        },
        // ⛔ THE TITLE LIVES HERE SO THERE IS NO SEPARATE HEADING BLOCK ABOVE THE CALENDAR.
        // It used to take a Heading block plus a thin Section just to put words over the widget,
        // which meant the gap above the calendar was set in one block and the calendar in another —
        // so tightening the spacing meant editing two things and watching the iframe re-render each
        // time. One block owns the words, the calendar and the space between them.
        title: { type: "text" as const, label: "Title above the calendar (leave blank for none)" },
        subtitle: { type: "text" as const, label: "Line under the title (optional)" },
        // ⛔ THE SPACING DIALS COME WITH THE TITLE — MOVING THE WORDS WITHOUT THEM IS A DOWNGRADE.
        // The title used to live in a Heading block, which carries Space above / Space below. Folding
        // it in here without these would have quietly taken away the two controls Steven reaches for
        // most, and made the layout feel like it had been buried in code. Same stepper, same steps.
        spaceAbove: {
          type: "custom" as const,
          label: "Space above (− / +)",
          render: ({ onChange, value }) => (
            <SizeStepper label={"Space above"} value={value as number} onChange={onChange} fallback={0} step={4} min={0} />
          ),
        },
        spaceBelow: {
          type: "custom" as const,
          label: "Space below (− / +)",
          render: ({ onChange, value }) => (
            <SizeStepper label={"Space below"} value={value as number} onChange={onChange} fallback={0} step={4} min={0} />
          ),
        },
        height: {
          type: "custom" as const,
          label: "Reserved height (− / +) — Cal.com resizes itself; this only holds space while it loads",
          render: ({ onChange, value }) => (
            <SizeStepper label={"Height"} value={value as number} onChange={onChange} fallback={620} step={20} min={320} />
          ),
        },
        // ⛔ WIDTH IS NOT COSMETIC ON A BOOKING WIDGET — IT CHANGES THE LAYOUT.
        // Cal.com's booker is responsive: given room it renders THREE COLUMNS side by side
        // (details | month grid | time slots); squeezed under ~1024px it stacks them vertically and
        // the whole thing turns into a long scroll. The old hardcoded `max-w-3xl` (48rem/768px) was
        // under that threshold, so the desktop embed always looked like the phone layout while the
        // same URL opened standalone looked right — which reads as "Cal.com is broken," not "the
        // column is narrow." Anything 64rem+ clears it.
        width: {
          ...WIDTH_FIELD,
          label: "Width — Cal.com needs 64rem+ to lay out side by side instead of stacking",
        },
        // Same dial the lead form has, so whichever block is the place people book, a button
        // anywhere on the site can point at it.
        anchor: {
          type: "text" as const,
          label: 'Link name — type "book" and any button can point at /#book',
        },
      },
      defaultProps: { src: "", title: "", subtitle: "", spaceAbove: 0, spaceBelow: 0, height: 620, width: "80rem", anchor: "" },
      render: ({ src, title, subtitle, spaceAbove, spaceBelow, height, width, anchor }) => {
        const h = typeof height === "number" ? height : 620;
        const raw = String(src || "").trim();
        const calLink = calLinkFrom(raw);
        // ⚠️ `gv=true` IS A GOOGLE FLAG AND ONLY A GOOGLE FLAG. It was being appended to whatever was
        // pasted, so Cal.com links carried a meaningless query string. Google's share dialog hands
        // you a link WITHOUT it, and that link renders a whole calendar UI instead of the booking
        // widget — plausible enough to ship — which is why it is still added for Google.
        const isGoogle = /(^|\.)calendar\.google\.com$/i.test((() => {
          try { return new URL(raw).hostname; } catch { return ""; }
        })());
        const url = !raw || !isGoogle || /[?&]gv=true/.test(raw)
          ? raw
          : `${raw}${raw.includes("?") ? "&" : "?"}gv=true`;
        return (
          <div
            id={anchor || undefined}
            className="mx-auto w-full"
            style={{
              paddingTop: `${typeof spaceAbove === "number" ? spaceAbove : 0}px`,
              paddingBottom: `${typeof spaceBelow === "number" ? spaceBelow : 0}px`,
              // Pages saved before this field existed have no width — keep them on the old 48rem so
              // nothing silently reflows underneath someone.
              maxWidth: width === "none" ? undefined : (width as string) || "48rem",
              ...(anchor ? { scrollMarginTop: 96 } : {}),
            }}
          >
            {title ? (
              <h2
                className="text-center text-3xl font-bold sm:text-4xl"
                style={{ color: "var(--color-sjc-ink)" }}
              >
                {title}
              </h2>
            ) : null}
            {subtitle ? (
              <p className="mt-3 text-center text-base" style={{ color: "var(--color-sjc-mute)" }}>
                {subtitle}
              </p>
            ) : null}
            <div
              className="overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm"
              style={{ marginTop: title || subtitle ? 28 : 0 }}
            >
              {/* Cal sizes its own iframe — see CalEmbed for why a fixed height cannot work, and why the
                  namespaced init in there must not be simplified. */}
              {calLink && CAL_EMBED_ENABLED ? (
                <CalEmbed calLink={calLink} minHeight={h} />
              ) : url ? (
                <iframe
                  src={url}
                  style={{ ["--bk-h" as string]: `${h}px`, ["--bk-h-sm" as string]: `${h + 320}px` }}
                  className="w-full border-0 h-[var(--bk-h-sm)] lg:h-[var(--bk-h)]"
                  title="Book a call"
                  loading="lazy"
                />
              ) : (
                <div
                  className="flex flex-col items-center justify-center gap-2 p-8 text-center text-sm"
                  style={{ minHeight: 220, color: "var(--color-sjc-muted, #6b7280)" }}
                >
                  <span className="text-2xl">📅</span>
                  <span>Paste your Cal.com event link or Google appointment-schedule link.</span>
                  <span className="text-xs opacity-70">Cal.com → your event → copy link</span>
                </div>
              )}
            </div>
            {/* Outside the widget's own box on purpose — never inside the Cal.com iframe or the
                Google embed, which we cannot write to anyway. See ConsentLine. */}
            {calLink || url ? (
              <ConsentLine className="mt-3 text-center text-xs text-[color:var(--color-sjc-mute)]" />
            ) : null}
          </div>
        );
      },
    },

    Divider: {
      label: "Divider (line)",
      fields: {
        color: { ...COLOR_FIELD, label: "Line colour" },
        thickness: {
          type: "custom" as const,
          label: "Thickness (− / +)",
          render: ({ onChange, value }) => (
            <SizeStepper label={"Thickness"} value={value as number} onChange={onChange} fallback={1} step={1} min={1} />
          ),
        },
        spacing: {
          type: "custom" as const,
          label: "Space above/below (− / +)",
          render: ({ onChange, value }) => (
            <SizeStepper label={"Space above/below"} value={value as number} onChange={onChange} fallback={24} step={4} min={0} />
          ),
        },
      },
      defaultProps: { color: "line", thickness: 1, spacing: 24 },
      render: ({ color, thickness, spacing }) => (
        <div style={{ padding: `${typeof spacing === "number" ? spacing : 24}px 0` }}>
          <hr style={{ border: "none", borderTop: `${typeof thickness === "number" ? thickness : 1}px solid ${resolveColorOr(color, "var(--color-sjc-line)")}`, margin: 0 }} />
        </div>
      ),
    },

    Columns: {
      label: "Columns (1 / 2 / 3 / 4)",
      fields: {
        columns: {
          type: "select" as const,
          label: "Number of columns",
          options: [
            { label: "1 column", value: 1 },
            { label: "2 columns", value: 2 },
            { label: "3 columns", value: 3 },
            { label: "4 columns", value: 4 },
          ],
        },
        gap: {
          type: "custom" as const,
          label: "Gap between columns (− / +)",
          render: ({ onChange, value }) => (
            <SizeStepper label={"Gap between columns"} value={value as number} onChange={onChange} fallback={24} step={4} min={0} />
          ),
        },
        // ── Unequal widths. "Text on the left two thirds, photo on the right third" is the single
        // most common small-business layout and every mainstream builder (Wix, Squarespace,
        // Webflow, GHL) has it; equal-only columns couldn't build it. Only reads at 2 or 3 columns
        // — a ratio saved against 1 or 4 is simply ignored by render, never a crash or blank block.
        // "Equal" is the default and is the exact behaviour this block already had, so nothing
        // already built moves.
        ratio: {
          type: "select" as const,
          label: "Column widths (2 or 3 columns only)",
          options: [
            { label: "Equal", value: "equal" },
            { label: "2:1 — wide left", value: "2:1" },
            { label: "1:2 — wide right", value: "1:2" },
            { label: "3:1 — wide left", value: "3:1" },
            { label: "1:3 — wide right", value: "1:3" },
            { label: "2:1:1", value: "2:1:1" },
            { label: "1:2:1", value: "1:2:1" },
            { label: "1:1:2", value: "1:1:2" },
          ],
        },
        // Grid's own default (`align-items: normal`, computed as stretch) is what every Columns
        // block already has on the page — a photo column and a text column both fill the row's
        // full height. "Top" reproduces that exactly by leaving align-items unset; only "Middle" /
        // "Bottom" write a style at all, so a saved-blank block is untouched.
        align: {
          type: "select" as const,
          label: "Vertical align",
          options: [
            { label: "Top", value: "top" },
            { label: "Middle", value: "middle" },
            { label: "Bottom", value: "bottom" },
          ],
        },
        // A text-left/photo-right hero read top-to-bottom on a phone puts the photo LAST, which is
        // backwards for the layout this field exists to unlock — the photo is what sells the scroll
        // stop. "As laid out" keeps today's DOM order (default, byte-identical); "Reverse" only
        // touches the mobile breakpoint this block already has (`max-md:`), never the desktop order.
        mobileOrder: {
          type: "select" as const,
          label: "Mobile stacking order",
          options: [
            { label: "As laid out", value: "asLaid" },
            { label: "Reverse on mobile", value: "reverse" },
          ],
        },
        col1: { type: "slot" as const },
        col2: { type: "slot" as const },
        col3: { type: "slot" as const },
        col4: { type: "slot" as const },
      },
      defaultProps: { columns: 2, gap: 24, ratio: "equal", align: "top", mobileOrder: "asLaid", col1: [], col2: [], col3: [], col4: [] },
      render: ({ columns, gap, ratio, align, mobileOrder, col1: Col1, col2: Col2, col3: Col3, col4: Col4 }) => {
        const n = Number(columns) || 1;
        const ratioKey = typeof ratio === "string" ? ratio : "equal";
        // ⚠️ LITERAL CLASSES ONLY. Tailwind compiles class NAMES it can see verbatim in this file's
        // source — `grid-cols-[${a}fr_${b}fr]` built from a variable would compile to nothing, the
        // documented trap for this block. Every ratio below is a full literal string of its own, not
        // assembled from ratioKey, matching the arbitrary-value grid syntax already used elsewhere
        // in this codebase (see CostComparisonChart.tsx's `grid-cols-[1.6fr_1fr_1fr]`).
        // FOUR ACROSS GOES 1 -> 2 -> 4, NOT 1 -> 4. Four cards side by side on a phone are
        // unreadable, and jumping straight to four at md crushes them on a tablet. A four-step
        // process reading as 2x2 on a tablet is the design's own intent, not a compromise.
        let cls: string;
        if (n >= 4) {
          cls = "grid-cols-1 md:grid-cols-2 lg:grid-cols-4";
        } else if (n === 3) {
          cls =
            ratioKey === "2:1:1"
              ? "grid-cols-1 md:grid-cols-[2fr_1fr_1fr]"
              : ratioKey === "1:2:1"
                ? "grid-cols-1 md:grid-cols-[1fr_2fr_1fr]"
                : ratioKey === "1:1:2"
                  ? "grid-cols-1 md:grid-cols-[1fr_1fr_2fr]"
                  : "grid-cols-1 md:grid-cols-3";
        } else if (n === 2) {
          cls =
            ratioKey === "2:1"
              ? "grid-cols-1 md:grid-cols-[2fr_1fr]"
              : ratioKey === "1:2"
                ? "grid-cols-1 md:grid-cols-[1fr_2fr]"
                : ratioKey === "3:1"
                  ? "grid-cols-1 md:grid-cols-[3fr_1fr]"
                  : ratioKey === "1:3"
                    ? "grid-cols-1 md:grid-cols-[1fr_3fr]"
                    : "grid-cols-1 md:grid-cols-2";
        } else {
          cls = "grid-cols-1";
        }
        const alignItems = align === "middle" ? "center" : align === "bottom" ? "end" : undefined;
        // Reversing DOM order outright would flip the desktop layout too (text/photo swap sides);
        // this only ever writes `max-md:order-*`, so nothing above the block's existing mobile
        // breakpoint changes — no new breakpoint added, per the constraint.
        const reverseMobile = mobileOrder === "reverse";
        let orderClasses: [string, string, string, string] = ["", "", "", ""];
        if (reverseMobile) {
          if (n === 2) orderClasses = ["max-md:order-2", "max-md:order-1", "", ""];
          else if (n === 3) orderClasses = ["max-md:order-3", "max-md:order-2", "max-md:order-1", ""];
          else if (n >= 4) orderClasses = ["max-md:order-4", "max-md:order-3", "max-md:order-2", "max-md:order-1"];
        }
        return (
          <div
            className={`grid ${cls}`}
            style={{ gap: `${typeof gap === "number" ? gap : 24}px`, ...(alignItems ? { alignItems } : {}) }}
          >
            <div className={orderClasses[0] || undefined}>
              <Col1 />
            </div>
            {n >= 2 && (
              <div className={orderClasses[1] || undefined}>
                <Col2 />
              </div>
            )}
            {n >= 3 && (
              <div className={orderClasses[2] || undefined}>
                <Col3 />
              </div>
            )}
            {n >= 4 && (
              <div className={orderClasses[3] || undefined}>
                <Col4 />
              </div>
            )}
          </div>
        );
      },
    },

    Heading: {
      label: "Heading",
      fields: {
        text: { type: "textarea" as const, label: "Text" },
        fontSize: {
          type: "custom" as const,
          label: "Font size (− / +)",
          render: ({ onChange, value }) => (
            <SizeStepper label={"Font size"} allowZero={false} value={value as number} onChange={onChange} fallback={32} />
          ),
        },
        spaceAbove: {
          type: "custom" as const,
          label: "Space above (− / +)",
          render: ({ onChange, value }) => (
            <SizeStepper label={"Space above"} value={value as number} onChange={onChange} fallback={0} step={4} min={0} />
          ),
        },
        spaceBelow: {
          type: "custom" as const,
          label: "Space below (− / +)",
          render: ({ onChange, value }) => (
            <SizeStepper label={"Space below"} value={value as number} onChange={onChange} fallback={12} step={4} min={0} />
          ),
        },
        align: { ...ALIGN_FIELD, label: "Align" },
        color: {
          type: "custom" as const,
          label: "Colour",
          render: ({ field, onChange, value }) => (
            <ColorField label={field?.label} value={value as string} onChange={onChange} />
          ),
        },
        // TWO-TONE — type the words you want in the accent colour and they get picked out of the
        // headline. A flat single-colour headline is the biggest thing separating a template
        // from a designed page, and it costs one text field.
        highlight: { type: "text" as const, label: "Words to colour differently (blank = none)" },
        highlightFade: {
          type: "custom" as const,
          label: "Fade those words to (blank = flat colour)",
          render: ({ field, onChange, value }) => (
            <ColorField label={field?.label} value={value as string} onChange={onChange} />
          ),
        },
        highlightColor: {
          type: "custom" as const,
          label: "Highlight colour",
          render: ({ field, onChange, value }) => (
            <ColorField label={field?.label} value={value as string} onChange={onChange} />
          ),
        },
        // The hand-drawn swipe under a headline. Blank = off, which is what every existing
        // heading on the site has saved, so nothing already built changes.
        underline: {
          type: "custom" as const,
          label: "Hand-drawn underline (blank = none)",
          render: ({ field, onChange, value }) => (
            <ColorField label={field?.label} value={value as string} onChange={onChange} />
          ),
        },
        // Same "Link name" dial the lead form and the calendar have.
        anchor: {
          type: "text" as const,
          label: 'Link name — type "book" and any button can point at /#book',
        },
      },
      defaultProps: { text: "New heading", fontSize: 0, spaceAbove: 0, spaceBelow: 12, align: "left" as const, color: "ink", underline: "", highlight: "", highlightColor: "", highlightFade: "", anchor: "" },
      render: ({ text, fontSize, spaceAbove, spaceBelow, align, color, underline, highlight, highlightColor, highlightFade, anchor }) => {
        const px = fontSize && fontSize > 0 ? fontSize : 32;

        // The marker swipe. A straight rule reads like a border; this reads like someone drew it.
        const swipeUnder = (inner: React.ReactNode, key?: string) => (
          <span key={key} className="relative inline-block">
            <span className="relative z-10">{inner}</span>
            <svg
              aria-hidden
              viewBox="0 0 100 10"
              preserveAspectRatio="none"
              className="absolute left-0 w-full"
              style={{ bottom: `-${Math.round(px * 0.08)}px`, height: `${Math.round(px * 0.22)}px`, color: resolveColor(underline), zIndex: 0 }}
            >
              <path d="M0 5 Q 50 10 100 5" stroke="currentColor" strokeWidth="4" fill="transparent" strokeLinecap="round" />
            </svg>
          </span>
        );

        // Split the headline around the highlighted words. Case-insensitive, so "premier pet wash"
        // finds "Premier Pet Wash"; if the words aren't in the text we render it unchanged rather
        // than silently dropping anything.
        //
        // When BOTH a highlight and an underline are set, the swipe goes under the highlighted
        // words only — not the whole headline. That's the move the design actually makes: one
        // phrase picked out in colour with a stroke under it, the rest left alone.
        const hl = (highlight || "").trim();
        const at = hl && highlightColor ? String(text || "").toLowerCase().indexOf(hl.toLowerCase()) : -1;

        let body: React.ReactNode;
        if (at >= 0) {
          // A second colour turns the picked-out phrase into a GRADIENT rather than a flat
          // colour — the "Win Everywhere." treatment, where the words fade from the accent into
          // white. Blank keeps the flat colour, so every heading already written is untouched.
          const marked = (
            <span
              key="hl"
              style={
                highlightFade
                  ? {
                      backgroundImage: `linear-gradient(90deg, ${resolveColor(highlightColor)} 0%, ${resolveColor(highlightFade)} 100%)`,
                      WebkitBackgroundClip: "text",
                      backgroundClip: "text",
                      color: "transparent",
                    }
                  : { color: resolveColor(highlightColor) }
              }
            >
              {text.slice(at, at + hl.length)}
            </span>
          );
          body = [
            text.slice(0, at),
            underline ? swipeUnder(marked, "hl-wrap") : marked,
            text.slice(at + hl.length),
          ];
        } else {
          body = underline ? swipeUnder(text) : text;
        }
        return (
          <h2
            // A heading can be a link target, so a button anywhere can point at /#<name>. Landing
            // on the HEADING rather than on the thing below it is the point: arrive at a calendar
            // and you cannot see what you are looking at.
            id={anchor || undefined}
            className="font-bold leading-tight tracking-tight"
            style={{
              ...(anchor ? { scrollMarginTop: 96 } : {}),
              fontSize: `${px}px`,
              textAlign: align,
              color: resolveColorOr(color, "var(--color-sjc-ink)"),
              marginTop: 0,
              marginBottom: 0,
              paddingTop: `${typeof spaceAbove === "number" ? spaceAbove : 0}px`,
              paddingBottom: `${typeof spaceBelow === "number" ? spaceBelow : 12}px`,
            }}
          >
            {body}
          </h2>
        );
      },
    },

    Text: {
      label: "Text box",
      fields: {
        // A full in-block word processor (bold/italic/underline/color/link on a selection).
        text: {
          type: "custom" as const,
          label: "Text",
          render: ({ onChange, value }) => (
            <RichText value={value as string} onChange={onChange} />
          ),
        },
        fontSize: {
          type: "custom" as const,
          label: "Font size (− / +)",
          render: ({ onChange, value }) => (
            <SizeStepper label={"Font size"} allowZero={false} value={value as number} onChange={onChange} fallback={18} />
          ),
        },
        spaceAbove: {
          type: "custom" as const,
          label: "Space above (− / +)",
          render: ({ onChange, value }) => (
            <SizeStepper label={"Space above"} value={value as number} onChange={onChange} fallback={16} step={4} min={0} />
          ),
        },
        spaceBelow: {
          type: "custom" as const,
          label: "Space below (− / +)",
          render: ({ onChange, value }) => (
            <SizeStepper label={"Space below"} value={value as number} onChange={onChange} fallback={0} step={4} min={0} />
          ),
        },
        align: { ...ALIGN_FIELD, label: "Align" },
        color: { ...COLOR_FIELD, label: "Default colour (whole block)" },
        // PILL MODE — turns a line of text into the little bordered badge a good design uses for
        // a star rating or an address. Blank = an ordinary paragraph, which is what every
        // existing Text block on the site has saved.
        pill: {
          type: "custom" as const,
          label: "Pill background (blank = plain text)",
          render: ({ field, onChange, value }) => (
            <ColorField label={field?.label} value={value as string} onChange={onChange} />
          ),
        },
        pillBorder: {
          type: "custom" as const,
          label: "Pill border colour",
          render: ({ field, onChange, value }) => (
            <ColorField label={field?.label} value={value as string} onChange={onChange} />
          ),
        },
        icon: { type: "select" as const, label: "Icon before the text", options: ICON_OPTIONS },
        iconColor: {
          type: "custom" as const,
          label: "Icon colour",
          render: ({ field, onChange, value }) => (
            <ColorField label={field?.label} value={value as string} onChange={onChange} />
          ),
        },
      },
      defaultProps: {
        text: "New paragraph. Select any word and use the toolbar to format it.",
        fontSize: 0,
        spaceAbove: 16,
        spaceBelow: 0,
        align: "left" as const,
        color: "ink",
        pill: "",
        pillBorder: "",
        icon: "",
        iconColor: "",
      },
      render: ({ text, fontSize, spaceAbove, spaceBelow, align, color, pill, pillBorder, icon, iconColor }) => {
        const pad = {
          paddingTop: `${typeof spaceAbove === "number" ? spaceAbove : 16}px`,
          paddingBottom: `${typeof spaceBelow === "number" ? spaceBelow : 0}px`,
        };
        const size = `${fontSize && fontSize > 0 ? fontSize : 18}px`;
        const body = (
          <span className="rt" style={{ fontSize: size }} dangerouslySetInnerHTML={{ __html: text }} />
        );

        // Plain paragraph — byte-identical to before when no pill and no icon are set.
        if (!pill && !pillBorder && !icon) {
          return (
            <div
              className="rt leading-relaxed"
              style={{ textAlign: align, color: resolveColorOr(color, "var(--color-sjc-ink)"), marginTop: 0, marginBottom: 0, ...pad, fontSize: size }}
              dangerouslySetInnerHTML={{ __html: text }}
            />
          );
        }

        const justify = align === "center" ? "center" : align === "right" ? "flex-end" : "flex-start";
        return (
          <div className="flex" style={{ justifyContent: justify, ...pad }}>
            <span
              className={`inline-flex items-center gap-2 leading-snug${pill || pillBorder ? " rounded-full px-4 py-2" : ""}`}
              style={{
                color: resolveColorOr(color, "var(--color-sjc-ink)"),
                // ⛔ WAS `background: pill || undefined` — THE PICKER'S VALUE HANDED STRAIGHT TO CSS.
                // ColorField saves a ROLE ("accent") or a marked hex ("custom:#ff0000"); neither is
                // valid CSS, so every colour this control could produce painted NOTHING. Only a
                // legacy raw hex ever worked, which is why it read as flaky rather than broken.
                // `pillBorder` on the very next line always resolved — two lines written a minute
                // apart and only one of them right.
                background: pill ? resolveColor(pill) : undefined,
                border: pillBorder ? `1px solid ${resolveColor(pillBorder)}` : undefined,
                boxShadow: pill || pillBorder ? "0 1px 2px rgba(0,0,0,0.05)" : undefined,
              }}
            >
              <Icon name={icon} size={Math.round((fontSize && fontSize > 0 ? fontSize : 18) * 0.95)} style={{ color: resolveColor(iconColor) }} />
              {body}
            </span>
          </div>
        );
      },
    },

    // Every field here defaults to blank/empty, and blank means "render exactly as before" —
    // the old .btn-cta, centred, no icon. Existing pages have none of these saved, so nothing
    // already built moves. Set them and you get the pill/outline/icon treatments a real design
    // uses (a filled Book button next to an outlined Call button with a phone icon).
    Button: {
      label: "Call-to-action button",
      fields: {
        title: { type: "text" as const, label: "Button text" },
        subtitle: { type: "textarea" as const, label: "Small line under (optional)" },
        href: { type: "text" as const, label: "Links to — a page (/about) or a full web address" },
        // ⛔ THE BUTTON POINTS OFF-SITE MORE THAN ANYTHING ELSE ON THE PAGE — booking links, Skool,
        // YouTube — and it was the one link block with no way to say so. Same control the header
        // menu and images already use, so there is one answer to this question site-wide.
        newTab: OPENS_IN_FIELD,
        icon: { type: "select" as const, label: "Icon", options: ICON_OPTIONS },
        variant: {
          type: "radio" as const,
          label: "Style",
          options: [
            { label: "Site default", value: "" },
            { label: "Filled", value: "filled" },
            { label: "Outlined", value: "outline" },
          ],
        },
        shape: {
          type: "radio" as const,
          label: "Shape",
          options: [
            { label: "Rounded", value: "" },
            { label: "Pill", value: "pill" },
          ],
        },
        color: {
          type: "custom" as const,
          label: "Button colour (blank = site default)",
          render: ({ field, onChange, value }) => (
            <ColorField label={field?.label} value={value as string} onChange={onChange} />
          ),
        },
        align: { ...ALIGN_FIELD, label: "Align" },
        fullWidth: {
          type: "radio" as const,
          label: "Width",
          options: [
            { label: "Fit text", value: false },
            { label: "Full width", value: true },
          ],
        },
        size: {
          type: "radio" as const,
          label: "Size",
          options: [
            { label: "Small", value: "small" },
            { label: "Medium", value: "" },
            { label: "Large", value: "large" },
          ],
        },
        labelColor: {
          type: "custom" as const,
          // ⚠️ THE FILLED VARIANT'S LABEL WAS HARDCODED #ffffff, so a pale brand colour (a light
          // yellow, say) gave white-on-yellow with no way in the panel to fix it. Blank keeps
          // that exact white — nothing already built moves.
          label: "Label colour (filled style; blank = white)",
          render: ({ field, onChange, value }) => (
            <ColorField label={field?.label} value={value as string} onChange={onChange} />
          ),
        },
      },
      defaultProps: {
        title: "Book the Call",
        subtitle: "",
        href: "/#contact",
        newTab: false,
        icon: "",
        variant: "",
        shape: "",
        color: "",
        align: "center" as Align,
        fullWidth: false,
        size: "",
        labelColor: "",
      },
      render: ({ title, subtitle, href, newTab, icon, variant, shape, color, align, fullWidth, size, labelColor }) => {
        // No styling chosen => the original button, untouched. Size/label colour only mean
        // anything on the styled anchor below, so they join the same gate.
        if (!variant && !shape && !color && !icon && !size && !labelColor) {
          return (
            <div className="mt-8 flex justify-center">
              <CtaButton title={title} subtitle={subtitle || undefined} href={href} newTab={newTab} />
            </div>
          );
        }
        const accent = resolveColorOr(color, "var(--color-sjc-blue)");
        const outlined = variant === "outline";
        const justify = align === "left" ? "flex-start" : align === "right" ? "flex-end" : "center";
        // "" (Medium) is the original px-8 py-4 with no explicit font size — the do-nothing value.
        const sizeClass = size === "small" ? "px-5 py-2.5 text-sm" : size === "large" ? "px-10 py-5 text-lg" : "px-8 py-4";
        const iconSize = size === "small" ? 16 : size === "large" ? 22 : 18;
        return (
          <div className="mt-6 flex" style={{ justifyContent: justify }}>
            <a
              href={href || "#"}
              // ⚠️ THE STYLED PATH TOO. This block goes through CtaButton when nothing is styled and
              // through this anchor the moment anything is — wire one and the setting works on half
              // the buttons on the site, which is worse than not having it at all.
              {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className={`inline-flex items-center justify-center gap-2 ${sizeClass} font-bold transition-all hover:-translate-y-0.5${
                shape === "pill" ? " rounded-full" : " rounded-xl"
              }${fullWidth ? " w-full" : ""}`}
              style={
                outlined
                  ? { border: `2px solid ${accent}`, color: accent, background: "transparent" }
                  : { background: accent, color: resolveColorOr(labelColor, "#ffffff"), boxShadow: accent.startsWith("var(") ? "0 8px 20px -6px rgba(0,0,0,0.25)" : `0 8px 20px -6px ${accent}80` }
              }
            >
              <span className="flex flex-col items-center leading-tight">
                <span className="flex items-center gap-2">
                  {title}
                  <Icon name={icon} size={iconSize} />
                </span>
                {subtitle ? <span className="text-xs font-medium opacity-80">{subtitle}</span> : null}
              </span>
            </a>
          </div>
        );
      },
    },

    PhoneLink: {
      label: "Phone link",
      fields: {
        label: { type: "text" as const, label: "Text" },
        tel: { type: "text" as const, label: "Phone number (digits, e.g. +12108514906)" },
      },
      defaultProps: {
        label: "Or call me directly: (210) 851-4906",
        tel: "+12108514906",
      },
      render: ({ label, tel }) => (
        <div className="mt-4 text-center">
          <a
            href={telLink(tel)}
            className="text-sm font-semibold text-[color:var(--color-sjc-blue)] hover:underline"
          >
            {label}
          </a>
        </div>
      ),
    },

    Video: {
      label: "Video / sizzle reel",
      fields: {
        src: { type: "text" as const, label: "Video URL — MP4 (Blob) or YouTube/Vimeo embed; blank = placeholder" },
        poster: {
          type: "custom" as const,
          label: "Poster image (optional) — thumbnail before play; blank = auto first frame",
          render: ({ onChange, value }) => (
            <ImageUpload value={value as string} onChange={onChange} />
          ),
        },
        caption: { type: "textarea" as const, label: "Placeholder caption" },
        width: { ...WIDTH_FIELD, label: "Width" },
        aspect: {
          type: "select" as const,
          label: "Aspect ratio",
          options: [
            { label: "16:9 (widescreen)", value: "16/9" },
            { label: "4:3", value: "4/3" },
            { label: "1:1 (square)", value: "1/1" },
            { label: "9:16 (vertical reel)", value: "9/16" },
          ],
        },
        autoplay: {
          type: "radio" as const,
          label: "Autoplay",
          options: [
            { label: "Off — visitor presses play", value: false },
            // ⚠️ AUTOPLAY MUST BE MUTED. Every browser blocks unmuted autoplay outright — turning
            // this on with sound left off silently never plays, with nothing on screen saying why.
            { label: "On — starts muted (browsers block unmuted autoplay)", value: true },
          ],
        },
        loop: {
          type: "radio" as const,
          label: "Loop",
          options: [
            { label: "Off", value: false },
            { label: "On", value: true },
          ],
        },
        muted: {
          type: "radio" as const,
          label: "Start muted",
          options: [
            { label: "Off", value: false },
            { label: "On", value: true },
          ],
        },
      },
      defaultProps: { src: "", poster: "", caption: "2-minute teaser — coming", width: "48rem", aspect: "16/9", autoplay: false, loop: false, muted: false },
      render: ({ src, caption, poster, width, aspect, autoplay, loop, muted }) => {
        const isFile = /\.(mp4|webm|mov|m4v)(\?|$)/i.test(src) || src.includes("blob.vercel-storage");
        // No poster set: append a #t=0.1 media fragment so Safari renders the first frame
        // instead of a black box (Chrome does this on its own; Safari needs the nudge).
        const videoSrc = poster || src.includes("#") ? src : `${src}#t=0.1`;
        // Autoplay forces muted regardless of the saved `muted` value — see the ⚠️ on the field.
        const effectiveMuted = autoplay ? true : !!muted;
        return (
          <div
            className="mx-auto mt-9 overflow-hidden rounded-2xl border border-white/15 bg-black/40"
            style={{ maxWidth: width === "none" ? undefined : width || "48rem", aspectRatio: aspect || "16/9" }}
          >
            {src ? (
              isFile ? (
                <video
                  src={videoSrc}
                  poster={poster || undefined}
                  controls
                  playsInline
                  preload="metadata"
                  autoPlay={!!autoplay}
                  loop={!!loop}
                  muted={effectiveMuted}
                  className="h-full w-full"
                />
              ) : (
                <iframe src={src} className="h-full w-full" allowFullScreen title="Video" />
              )
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-3 text-white/70">
                <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/40 text-2xl">
                  &#9654;
                </span>
                <span className="text-sm uppercase tracking-[0.18em]">{caption}</span>
              </div>
            )}
          </div>
        );
      },
    },

    // The hero photo treatment — tilt, glow, white frame, and up to two cards floating on the
    // photo's corners. Separate from Image because the badges sit ON the photo and therefore have
    // to live in the same box; assembling that from loose blocks would need absolute-position
    // controls in the builder. Every effect is optional, so this also renders a plain photo.
    TalkingHero: {
      label: "Talking hero (Steven's twin over the room)",
      fields: {
        eyebrow: { type: "text" as const, label: "Eyebrow — original grid only (once placed by hand, the site navigation carries the name)" },
        headline: { type: "textarea" as const, label: "Headline" },
        byline: { type: "text" as const, label: "Byline (under the headline)" },
        opener: { type: "textarea" as const, label: "The first line the visitor reads (the twin says it once they tap)" },
        // Two different features, one block (Steven, 09-13). Film = the demo, until the live
        // back-and-forth is ready to go to market.
        mode: {
          type: "radio" as const,
          label: "What the orb does",
          options: [
            { label: "Demo: play the film, orb = sound on / off", value: "film" },
            { label: "Live: talk back and forth (not ready)", value: "live" },
          ],
        },
        // Declared HERE so withSpacingControls leaves this block alone: on the hero, space above and
        // below are inside the room (they move the placed things), never a band around it.
        spaceAbove: {
          type: "custom" as const,
          label: "Space above — inside the room: moves everything down, nothing turns white",
          render: ({ onChange, value }) => (
            <SizeStepper label={"Space above"} value={value as number} onChange={onChange} fallback={0} step={8} min={0} />
          ),
        },
        spaceBelow: {
          type: "custom" as const,
          label: "Space below — inside the room: moves everything up",
          render: ({ onChange, value }) => (
            <SizeStepper label={"Space below"} value={value as number} onChange={onChange} fallback={0} step={8} min={0} />
          ),
        },
        filmWide: { type: "text" as const, label: "The film, laptop (16:9 mp4 URL — demo mode)" },
        filmTall: { type: "text" as const, label: "The film, phone (9:16 mp4 URL — demo mode)" },
        ctaTalk: { type: "text" as const, label: "Words under the orb — live mode only (blank = none)" },
        ctaType: { type: "text" as const, label: "Type-instead button — live mode only (blank = none)" },
        idleWide: { type: "text" as const, label: "Idle loop, laptop (16:9 mp4 URL)" },
        idleTall: { type: "text" as const, label: "Idle loop, phone (9:16 mp4 URL)" },
        poster: { type: "text" as const, label: "Poster image URL (first frame while the loop loads)" },
        videoUrl: { type: "text" as const, label: "The 3-minute version (mp4 URL — blank hides the play button)" },
        videoLabel: { type: "text" as const, label: "Play button label" },
        minHeight: {
          type: "custom" as const,
          label: "Canvas height on a laptop (% of the screen)",
          render: ({ onChange, value }) => (
            <SizeStepper label={"Canvas height"} value={value as number} onChange={onChange} fallback={86} step={2} min={50} allowZero={false} />
          ),
        },
        // Placed layout only (09-12 call model): how long the visitor can go quiet before the
        // twin nudges them, and how many nudges before the call goes to sleep on its own.
        nudgeSeconds: {
          type: "custom" as const,
          label: "Silence before a nudge (seconds)",
          render: ({ onChange, value }) => (
            <SizeStepper label={"Nudge after"} value={value as number} onChange={onChange} fallback={8} step={1} min={3} allowZero={false} unit="s" />
          ),
        },
        nudgeCount: {
          type: "custom" as const,
          label: "Nudges before the call goes quiet",
          render: ({ onChange, value }) => (
            <SizeStepper label={"Nudges"} value={value as number} onChange={onChange} fallback={2} step={1} min={0} allowZero unit="" />
          ),
        },
        // The layout is placed ON THE HERO, not in this panel (ruled 09-12: drag it where you want
        // it, size in px, one set for a laptop and one for a phone). The field exists so the prop
        // survives every layer that drops unnamed props; the control is the canvas itself.
        // Lines added from the strip's "+ Text" (09-13). Words live here so the prop survives every
        // layer that drops unnamed props; they are typed ON the hero, so the panel only counts them.
        extra: {
          type: "custom" as const,
          label: "Added lines",
          render: ({ value }) => (
            <div style={{ fontSize: 12, color: "#6b7280", lineHeight: 1.5 }}>
              {Array.isArray(value) && value.length ? `${value.length} added — click one on the hero to move or type it.` : "None — press + Text on the hero to add one."}
            </div>
          ),
        },
        layout: {
          type: "custom" as const,
          label: "Where things sit",
          render: ({ value, onChange }) => (
            <div style={{ fontSize: 12, color: "#6b7280", lineHeight: 1.5 }}>
              {value ? "Placed by hand on the hero — drag, resize and type there. " : "Not placed yet — the block uses its original grid. "}
              <button
                type="button"
                onClick={() => onChange(value ? null : HERO_LAYOUT_DEFAULTS)}
                style={{ padding: "4px 8px", fontSize: 12, borderRadius: 6, border: "1px solid #d1d5db", background: "#fff", cursor: "pointer", marginTop: 6 }}
              >
                {value ? "Back to the original grid" : "Place things by hand"}
              </button>
            </div>
          ),
        },
      },
      defaultProps: TALKING_HERO_DEFAULTS,
      render: ({ id, eyebrow, headline, byline, opener, ctaTalk, ctaType, idleWide, idleTall, poster, videoUrl, videoLabel, minHeight, layout, nudgeSeconds, nudgeCount, extra, mode, filmWide, filmTall, spaceAbove, spaceBelow, puck }) => (
        <TalkingHeroSwitch
          id={id} editing={puck?.isEditing}
          eyebrow={eyebrow} headline={headline} byline={byline} opener={opener} ctaTalk={ctaTalk} ctaType={ctaType}
          idleWide={idleWide} idleTall={idleTall} poster={poster} videoUrl={videoUrl} videoLabel={videoLabel} minHeight={minHeight}
          layout={layout} nudgeSeconds={nudgeSeconds} nudgeCount={nudgeCount} extra={extra}
          mode={mode} filmWide={filmWide} filmTall={filmTall} spaceAbove={spaceAbove} spaceBelow={spaceBelow}
        />
      ),
    },

    HeroImage: {
      label: "Hero photo (tilt + floating cards)",
      fields: {
        src: {
          type: "custom" as const,
          label: "Photo",
          render: ({ onChange, value }) => (
            <ImageUpload value={value as string} onChange={onChange} />
          ),
        },
        alt: { type: "text" as const, label: "Alt text (describe the photo)" },
        height: {
          type: "custom" as const,
          label: "Photo height (− / +)",
          render: ({ onChange, value }) => (
            <SizeStepper label={"Photo height"} value={value as number} onChange={onChange} fallback={560} step={20} min={160} allowZero={false} />
          ),
        },
        tilt: {
          type: "select" as const,
          label: "Tilt",
          options: [
            { label: "Straight", value: 0 },
            { label: "Slight right (2°)", value: 2 },
            { label: "Right (3°)", value: 3 },
            { label: "Slight left (−2°)", value: -2 },
            { label: "Left (−3°)", value: -3 },
          ],
        },
        radius: {
          type: "custom" as const,
          label: "Corner rounding (− / +)",
          render: ({ onChange, value }) => (
            <SizeStepper label={"Corner rounding"} value={value as number} onChange={onChange} fallback={40} step={4} min={0} />
          ),
        },
        frame: {
          type: "select" as const,
          label: "White frame",
          options: [
            { label: "White frame", value: "#ffffff" },
            { label: "No frame", value: "" },
          ],
        },
        glow: {
          type: "custom" as const,
          label: "Glow behind photo (blank = none)",
          render: ({ field, onChange, value }) => (
            <ColorField label={field?.label} value={value as string} onChange={onChange} />
          ),
        },
        badgeTitle: { type: "text" as const, label: "Floating card — bold line (blank = hide)" },
        badgeBody: { type: "text" as const, label: "Floating card — small line" },
        pillText: { type: "text" as const, label: "Corner pill — e.g. Open Today (blank = hide)" },
        pillColor: {
          type: "custom" as const,
          label: "Corner pill colour",
          render: ({ field, onChange, value }) => (
            <ColorField label={field?.label} value={value as string} onChange={onChange} />
          ),
        },
        spaceAbove: {
          type: "custom" as const,
          label: "Space above (− / +)",
          render: ({ onChange, value }) => (
            <SizeStepper label={"Space above"} value={value as number} onChange={onChange} fallback={0} step={4} min={0} />
          ),
        },
        spaceBelow: {
          type: "custom" as const,
          label: "Space below (− / +)",
          render: ({ onChange, value }) => (
            <SizeStepper label={"Space below"} value={value as number} onChange={onChange} fallback={0} step={4} min={0} />
          ),
        },
      },
      defaultProps: HERO_IMAGE_DEFAULTS,
      // Destructured rather than spread: Puck also injects `puck`, `editMode` and `id` into every
      // render, and HeroImage only accepts its own props.
      render: ({ src, alt, height, tilt, glow, frame, radius, badgeTitle, badgeBody, pillText, pillColor, spaceAbove, spaceBelow }) => (
        <HeroImage
          src={src} alt={alt} height={height} tilt={tilt} glow={glow} frame={frame} radius={radius}
          badgeTitle={badgeTitle} badgeBody={badgeBody} pillText={pillText} pillColor={pillColor}
          spaceAbove={spaceAbove} spaceBelow={spaceBelow}
        />
      ),
    },

    Image: {
      label: "Image / screenshot",
      fields: {
        src: {
          type: "custom" as const,
          label: "Image",
          render: ({ onChange, value }) => (
            <ImageUpload value={value as string} onChange={onChange} />
          ),
        },
        // CROPPING, WITHOUT TOUCHING THE FILE. A phone screen in a wide photo is unreadable in a
        // narrow card because most of the frame is blurred background. Re-cropping the file in an
        // image editor and re-uploading works, and it means every reframe goes through Claude.
        // These three do it live: pick a shape, zoom in, choose what stays in view. The original
        // upload is never altered, so nothing is lost and it can be undone by setting Shape to
        // "Whole image".
        shape: {
          type: "select" as const,
          label: "Shape — crop the image to fit",
          options: [
            { label: "Whole image (no crop)", value: "" },
            { label: "Landscape 4:3", value: "4/3" },
            { label: "Wide 16:9", value: "16/9" },
            { label: "Square", value: "1/1" },
            { label: "Tall 3:4", value: "3/4" },
          ],
        },
        zoom: {
          type: "custom" as const,
          label: "Zoom % (100 = fit, higher = closer)",
          render: ({ onChange, value }) => (
            <SizeStepper label={"Zoom % (100 = fit, higher = closer)"} value={value as number} onChange={onChange} fallback={100} step={10} min={100} allowZero={false} unit="%" />
          ),
        },
        focus: {
          type: "select" as const,
          label: "Keep in view — what the crop centres on",
          options: [
            { label: "Centre", value: "center" },
            { label: "Top", value: "top" },
            { label: "Bottom", value: "bottom" },
            { label: "Left", value: "left" },
            { label: "Right", value: "right" },
            { label: "Top left", value: "left top" },
            { label: "Top right", value: "right top" },
            { label: "Bottom left", value: "left bottom" },
            { label: "Bottom right", value: "right bottom" },
          ],
        },
        alt: { type: "text" as const, label: "Alt text (describe the image)" },
        caption: { type: "textarea" as const, label: "Caption (optional)" },
        captionColor: { ...COLOR_FIELD, label: "Caption colour" },
        maxWidth: {
          type: "custom" as const,
          label: "Max width px (0 = full width)",
          render: ({ onChange, value }) => (
            <SizeStepper label={"Max width px (0 = full width)"} value={value as number} onChange={onChange} fallback={0} step={40} min={0} />
          ),
        },
        spaceAbove: {
          type: "custom" as const,
          label: "Space above (− / +)",
          render: ({ onChange, value }) => (
            <SizeStepper label={"Space above"} value={value as number} onChange={onChange} fallback={24} step={4} min={0} />
          ),
        },
        spaceBelow: {
          type: "custom" as const,
          label: "Space below (− / +)",
          render: ({ onChange, value }) => (
            <SizeStepper label={"Space below"} value={value as number} onChange={onChange} fallback={0} step={4} min={0} />
          ),
        },
        rounded: {
          type: "select" as const,
          label: "Rounded corners",
          options: [
            { label: "None", value: "0" },
            { label: "Small (8px)", value: "8px" },
            { label: "Large (16px)", value: "16px" },
            { label: "Full circle", value: "9999px" },
          ],
        },
        align: { ...ALIGN_FIELD, label: "Align" },
        linkUrl: { type: "text" as const, label: "Link URL (make the image clickable)" },
        openInNewTab: {
          type: "radio" as const,
          label: "Opens in",
          options: [
            { label: "Same tab", value: "no" },
            { label: "New tab", value: "yes" },
          ],
        },
      },
      defaultProps: IMAGE_DEFAULTS,
      render: ({ src, alt, caption, captionColor, maxWidth, rounded, align, spaceAbove, spaceBelow, linkUrl, openInNewTab, shape, zoom, focus }) => {
        const alignItems = align === "center" ? "center" : align === "right" ? "flex-end" : "flex-start";
        const maxW = maxWidth && maxWidth > 0 ? `${maxWidth}px` : undefined;
        const radius = rounded || "16px";
        // No shape chosen => the original behaviour exactly: the whole image, letterboxed to fit.
        // A shape turns on cropping — the frame holds the aspect ratio, the image covers it, and
        // zoom/focus decide which part you see. Nothing is written back to the file.
        const z = typeof zoom === "number" && zoom > 100 ? zoom : 100;
        const pos = focus || "center";
        const img = src ? (
          shape ? (
            <div
              style={{
                width: "100%",
                maxWidth: maxW,
                aspectRatio: shape,
                overflow: "hidden",
                borderRadius: radius,
                border: "1px solid var(--color-sjc-line)",
                boxShadow: "0 1px 3px 0 rgb(0 0 0 / 0.1)",
              }}
            >
              <img
                src={src}
                alt={alt || ""}
                style={{
                  width: "100%",
                  height: "100%",
                  display: "block",
                  objectFit: "cover" as const,
                  objectPosition: pos,
                  // Scale from the same point the crop favours, so zooming in does not drift
                  // away from whatever you asked to keep in view.
                  transform: z > 100 ? `scale(${z / 100})` : undefined,
                  transformOrigin: pos,
                }}
              />
            </div>
          ) : (
            <img
              src={src}
              alt={alt || ""}
              style={{
                width: "100%",
                maxWidth: maxW,
                borderRadius: radius,
                display: "block",
                border: "1px solid var(--color-sjc-line)",
                boxShadow: "0 1px 3px 0 rgb(0 0 0 / 0.1)",
                objectFit: "contain" as const,
              }}
            />
          )
        ) : null;
        // When a Link URL is set, the image becomes a clickable link (new tab by default).
        // Empty Link URL => bare image, exactly as before (zero change to existing pages).
        const linked = img && linkUrl ? (
          <a
            href={linkUrl}
            target={openInNewTab === "no" ? undefined : "_blank"}
            rel="noopener noreferrer"
            style={{ display: "block", width: "100%", maxWidth: maxW, cursor: "pointer" }}
          >
            {img}
          </a>
        ) : (
          img
        );
        return (
          <figure style={{ display: "flex", flexDirection: "column", alignItems, marginTop: 0, marginBottom: 0, paddingTop: `${typeof spaceAbove === "number" ? spaceAbove : 24}px`, paddingBottom: `${typeof spaceBelow === "number" ? spaceBelow : 0}px` }}>
            {src ? (
              linked
            ) : (
              <div
                style={{
                  width: "100%",
                  maxWidth: maxW,
                  borderRadius: radius,
                  aspectRatio: "4/3",
                  minHeight: "120px",
                  background: "#f3f4f6",
                  border: "2px dashed #d1d5db",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#9ca3af",
                  fontSize: "14px",
                }}
              >
                {alt || "Image placeholder"}
              </div>
            )}
            {caption && (
              <figcaption style={{ marginTop: "0.5rem", fontSize: "0.875rem", color: resolveColorOr(captionColor, "#6b7280"), textAlign: "center" }}>
                {caption}
              </figcaption>
            )}
          </figure>
        );
      },
    },

    Conversation: {
      label: "Chat bubbles (text conversation)",
      fields: {
        messages: {
          type: "array" as const,
          label: "Messages",
          arrayFields: {
            from: {
              type: "radio" as const,
              label: "From",
              options: [
                { label: "Chloe", value: "chloe" },
                { label: "Lead", value: "lead" },
              ],
            },
            text: { type: "textarea" as const, label: "Message" },
          },
          getItemSummary: (i: { from: string; text: string }) =>
            (i.text ? i.text.slice(0, 38) : i.from || "message"),
        },
        chloeLabel: { type: "text" as const, label: "Chloe's name label" },
        leadLabel: { type: "text" as const, label: "Lead's name label" },
        caption: { type: "textarea" as const, label: "Caption (below the thread)" },
        captionColor: { ...COLOR_FIELD, label: "Caption colour" },
      },
      defaultProps: CONVERSATION_DEFAULTS,
      render: ({ caption, captionColor, chloeLabel, leadLabel, messages }) => (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: "1.5rem" }}>
          <div
            style={{
              width: "100%",
              maxWidth: "440px",
              // ONE PALETTE FOR EVERY CHLOE CONVERSATION (Steven, 2026-10-02): three tones, like the
              // application form - near-black panel, chocolate for the person texting in, copper for Chloe.
              background: "#0B0906",
              borderRadius: "22px",
              padding: "18px 14px",
              display: "flex",
              flexDirection: "column",
              gap: "10px",
              border: "1px solid rgba(222,134,52,.28)",
            }}
          >
            {(messages || []).map((m: { from: string; text: string }, i: number) => {
              const isChloe = (m.from || "chloe") === "chloe";
              return (
                <div
                  key={i}
                  style={{ display: "flex", flexDirection: "column", alignItems: isChloe ? "flex-end" : "flex-start" }}
                >
                  <span
                    style={{
                      // ⛔ THE TWO SPEAKER LABELS ARE BLACK, NOT A GREY. 11px #9ca3af on the
                      // #f5f5f7 card was 2.3:1; #4b5563 was the next try and Steven still could
                      // not read it: *"make it a black font."* A label being quiet is worth
                      // nothing if the reader cannot tell who is talking.
                      fontSize: "13px",
                      fontWeight: 600,
                      color: isChloe ? "#F6BC76" : "#B8A58C",
                      margin: isChloe ? "0 8px 2px 0" : "0 0 2px 8px",
                    }}
                  >
                    {isChloe ? chloeLabel || "Chloe" : leadLabel || "Lead"}
                  </span>
                  <div
                    style={{
                      maxWidth: "84%",
                      padding: "10px 15px",
                      borderRadius: "20px",
                      fontSize: "15px",
                      lineHeight: 1.4,
                      whiteSpace: "pre-wrap" as const,
                      background: isChloe ? "linear-gradient(180deg,#B35F1D,#8F4515)" : "#211C17",
                      color: isChloe ? "#FFF3E0" : "#E9DCCB",
                      border: isChloe ? "1px solid #DE8634" : "1px solid rgba(222,134,52,.18)",
                      borderBottomRightRadius: isChloe ? "5px" : "20px",
                      borderBottomLeftRadius: isChloe ? "20px" : "5px",
                    }}
                  >
                    {m.text}
                  </div>
                </div>
              );
            })}
          </div>
          {caption && (
            // ⛔ THE CAPTION SITS OUTSIDE THE CARD, ON THE SECTION'S OWN BACKGROUND — and Section
            // cascades NO text colour, so the old #6b7280 was grey on the navy band: invisible.
            // Both live threads (speed-to-lead, automated-five-star-reviews) are on #0a1f4d, so the
            // fallback is a light one; `captionColor` overrides it for a light band.
            <p style={{ marginTop: "0.7rem", fontSize: "1rem", lineHeight: 1.5, color: resolveColorOr(captionColor, "#D9CBB8"), textAlign: "center", maxWidth: "440px" }}>
              {caption}
            </p>
          )}
        </div>
      ),
    },

    // Wrapped homepage sections — each renders the real live component as a single
    // draggable/deletable block. (Their internal text becomes Puck-editable in a later pass.)
    // Med-Spa page sections — full field schemas, copy editable in the builder.
    // Industry deep page (HVAC / Roofing / Garage Doors …) — full template, copy editable.
  },
} satisfies Config;

// ── EVERY BLOCK GETS THE SAME TWO SPACING CONTROLS ───────────────────────────────────────────
//
// Steven: *"I don't need every micro setting editable. Just the basic section padding and so
// forth… I want everything in this template to be the same."* Four blocks had spacing; twenty-two
// did not, so adding space anywhere else meant dragging in a Spacer. Adding the pair by hand to
// each one is twenty-two chances to name it differently — which is how the panel got this way.
// So it is added ONCE, here, and every block is identical by construction.
//
// ⛔ THE WRAPPER IS NOT EMITTED UNTIL IT IS USED, AND THAT IS THE WHOLE SAFETY STORY.
//
// Wrapping unconditionally would put a new element between every block and its parent on every
// page — inert at zero padding, but not harmless: a card in a Columns row would stop stretching to
// its neighbours' height (the column sizes the wrapper, not the card), anything sticky would stick
// inside the wrapper instead of the page, and a full-height block would lose its chain. None of
// that crashes; it is the kind of drift you notice on a client's site a week later.
//
// With both values at zero — which is every block on every page that exists today — `render`
// returns exactly what it returned before, byte for byte. The wrapper appears only where spacing
// has deliberately been dialled in.
//
// ⚠️ SKIPPED, AND WHY. Chrome (SiteHeader/SiteFooter) sets its own band depth. Section and
// DesignSection are bands with their own padding. FormStep/FormQuestion are screens inside a
// wizard, not page blocks. Anything already carrying `spaceAbove` or `paddingTop` keeps its own.
const SPACING_SKIP = new Set([
  "SiteHeader",
  "SiteFooter",
  "Section",
  "DesignSection",
  "FormStep",
  "FormQuestion",
]);

type LooseComponent = {
  fields?: Record<string, unknown>;
  defaultProps?: Record<string, unknown>;
  render: (props: Record<string, unknown>) => React.ReactNode;
};

function withSpacingControls(cfg: Config<Props, RootProps>): Config<Props, RootProps> {
  const components = cfg.components as unknown as Record<string, LooseComponent>;

  for (const [name, component] of Object.entries(components)) {
    if (SPACING_SKIP.has(name)) continue;
    const fields = component.fields || {};
    // Already has its own spacing, under either vocabulary — leave it alone rather than give it
    // a second, competing pair.
    if ("spaceAbove" in fields || "paddingTop" in fields) continue;

    component.fields = {
      ...fields,
      spaceAbove: {
        type: "custom",
        label: "Space above (− / +)",
        render: ({ onChange, value }: { onChange: (v: number | null) => void; value: unknown }) => (
          <SizeStepper label={"Space above"} value={value as number} onChange={onChange} fallback={0} step={8} min={0} />
        ),
      },
      spaceBelow: {
        type: "custom",
        label: "Space below (− / +)",
        render: ({ onChange, value }: { onChange: (v: number | null) => void; value: unknown }) => (
          <SizeStepper label={"Space below"} value={value as number} onChange={onChange} fallback={0} step={8} min={0} />
        ),
      },
    };
    component.defaultProps = { ...(component.defaultProps || {}), spaceAbove: 0, spaceBelow: 0 };

    const inner = component.render;
    component.render = (props: Record<string, unknown>) => {
      const above = typeof props.spaceAbove === "number" ? props.spaceAbove : 0;
      const below = typeof props.spaceBelow === "number" ? props.spaceBelow : 0;
      const node = inner(props);
      // ⛔ NOTHING SET -> NOTHING ADDED. Not an empty div, not a fragment: the original node.
      if (!above && !below) return node;
      // Named so a block can paint its own spacing: the talking hero's Space above paints the
      // room's dark, not the page's white (Steven, 09-13: "it adds a white section to the page").
      return <div data-spacing-for={name} style={{ paddingTop: above, paddingBottom: below }}>{node}</div>;
    };
  }
  return cfg;
}

export const config = withSpacingControls(baseConfig);

// Seed = the current /about page expressed as Puck blocks, so Steven opens the editor to the
// page he already has and can immediately add / delete / reorder. (The headshot image block
// is intentionally left out of this first pilot; text + CTA are what he wanted to manipulate.)
export const SEED: Data = {
  root: {},
  content: [
    {
      type: "Section",
      props: {
        id: "sec-1",
        background: "#f3f4f6",
        content: [
          { type: "Text", props: { id: "s1-eyebrow", text: "MY STORY", align: "left" } },
          {
            type: "Heading",
            props: {
              id: "s1-h1",
              text: "I'm a solo entrepreneur, just like you. Four businesses of my own since 1986 — and now this one.",
              level: "h1",
              align: "left",
            },
          },
          {
            type: "Text",
            props: {
              id: "s1-intro",
              text: "And the whole time, I had the same problem you have. I could never find people worth the effort — people who'd stick around, take the training, and actually do the job right. So I did it all myself. The whole way.",
              align: "left",
            },
          },
        ],
      },
    },
    {
      type: "Section",
      props: {
        id: "sec-2",
        background: "#ffffff",
        content: [
          {
            type: "Heading",
            props: { id: "s2-h2", text: "I never could find people worth the effort.", level: "h2", align: "left" },
          },
          {
            type: "Text",
            props: {
              id: "s2-p1",
              text: "I'm Steven James. I've run my own businesses for four decades — four of them, in four different trades. A restaurant in 1986. A mortgage company with my brother. A roofing company. A trucking company I ran for twenty years. And now this one — the AI business.",
              align: "left",
            },
          },
          {
            type: "Text",
            props: {
              id: "s2-p2",
              text: "And in every one of them, I hit the same wall: I could never find people who'd stick around, take the training, and be worth the effort. They quit. They cut corners. They went off and did their own thing. So I gave up on it and did everything myself — the work, the books, the follow-up, the ads, and yes, I was the computer guy too. Whatever needed doing, that was me.",
              align: "left",
            },
          },
          {
            type: "Text",
            props: {
              id: "s2-p3",
              text: "So I've been sitting in your exact chair, doing 90% of it with my own two hands, longer than most of these consultants have been alive. I know what it feels like to be great at the work and still buried under every other job in the company. I lived it four times.",
              align: "left",
            },
          },
        ],
      },
    },
    {
      type: "Section",
      props: {
        id: "sec-3",
        background: "#f3f4f6",
        content: [
          {
            type: "Heading",
            props: { id: "s3-h2", text: "Then, for the first time, that problem got solved.", level: "h2", align: "left" },
          },
          {
            type: "Text",
            props: {
              id: "s3-p1",
              text: "Every decade handed me a slightly better set of tools. Phone, fax, the first websites, email blasts, the customer list software. Each one helped a little. But not one of them ever did the actual work. They sat there and waited for me to push the button. They were tools, and I was still the one holding them.",
              align: "left",
            },
          },
          {
            type: "Text",
            props: {
              id: "s3-p2",
              text: "Twenty-four months ago that changed for good. I could finally hire the employee I'd been looking for my whole career — an AI employee. It takes the training. It doesn't quit. It doesn't go off and freelance. It doesn't call in sick or take days off. It answers every lead the second it comes in, follows up, books the appointment, and circles back on the cold ones. It does the job the same way every time, and I can see everything it does.",
              align: "left",
            },
          },
          {
            type: "Text",
            props: {
              id: "s3-p3",
              text: "Now here's the part that matters. Just about everyone else selling AI right now is selling you a chatbot — a little pop-up that answers a question and then hands you back the work. That's not an employee. What I do is build a real AI employee into the six systems that run your business, so it works your leads and your calendar like a real member of your staff. That part is hard, and it's the part nobody else has figured out. I build it myself, by hand.",
              align: "left",
            },
          },
          {
            type: "Text",
            props: {
              id: "s3-p4",
              text: "I built it for my own company first. Steven James Consulting runs on its own AI employees today — the exact same thing I'll set up for you. I'm not selling you an idea. I'm selling you the thing I already run my own business on.",
              align: "left",
            },
          },
        ],
      },
    },
    {
      type: "Section",
      props: {
        id: "sec-4",
        background: "#ffffff",
        content: [
          {
            type: "Heading",
            props: { id: "s4-h2", text: "That's why I started this: to set it up for you, and put you in charge of it.", level: "h2", align: "left" },
          },
          {
            type: "Text",
            props: {
              id: "s4-p1",
              text: "Most people calling themselves AI consultants right now are just reselling somebody else's gadget. I'm a guy who's been building this stuff with his own hands, in real businesses, since 1986. I just finally have what I need to do it the way it should be done.",
              align: "left",
            },
          },
          {
            type: "Text",
            props: {
              id: "s4-p2",
              text: "I set the AI employee up on the six systems that make you money, and I keep them getting better. I don't take the reins from you. I do the hard part in the background so you never have to think about it — and you keep your hand on every lead and every dollar.",
              align: "left",
            },
          },
          {
            type: "Text",
            props: {
              id: "s4-p3",
              text: "You stay in charge. You're the one running it. I just build the thing and keep it running, so the whole machine answers to you.",
              align: "left",
            },
          },
        ],
      },
    },
    {
      type: "Section",
      props: {
        id: "sec-5",
        background: "#f3f4f6",
        content: [
          {
            type: "Heading",
            props: { id: "s5-h2", text: "Want to see what this would look like in your shop?", level: "h2", align: "center" },
          },
          {
            type: "Text",
            props: {
              id: "s5-p",
              text: "Apply to work with me. You tell me how you run things today, and I'll show you exactly where an AI employee fits in — with you in charge the whole way.",
              align: "center",
            },
          },
          {
            type: "Button",
            props: {
              id: "s5-cta",
              title: "Apply to work with me",
              subtitle: "A quick call to see where an AI employee fits into your business.",
              href: "/#contact",
            },
          },
          {
            type: "PhoneLink",
            props: { id: "s5-phone", label: "Or call me directly: (210) 851-4906", tel: "+12108514906" },
          },
        ],
      },
    },
  ],
};

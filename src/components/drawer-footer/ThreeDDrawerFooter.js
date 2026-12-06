// Adapted from Matthias Ölschlegel’s ThreeDDrawerFooter for Framer.
// https://framer.com/m/ThreeDDrawerFooter-pEns56J65br6.js@aBJ0whDZPyDQtHUsi8Zk
import {
  jsx as _jsx,
  jsxs as _jsxs,
  Fragment as _Fragment,
} from "react/jsx-runtime";
import * as React from "react";
import { Link } from "react-router-dom";
import impressionFont from "./assets/impression.woff2?no-inline";
import letterFont from "./assets/letter.woff2?no-inline";
import grain from "./assets/grain.png";
import etching from "./assets/etching.jpg";
const groups = ["studio", "library", "social"];
const navigationNames = {
  studio: "Studio",
  library: "Library",
  social: "Elsewhere",
};
const signatureColors = {
  enamel: "#354BC2",
  ground: "#EAE7DF",
  accent: "#D6D1C3",
  tiles: "#625B51",
  text: "#2D2C29",
  reverseInk: "#494639",
};
const place = { heading: "Location", detail: "Germany\nWorking worldwide." };
const intro = "Independent design and development\nfor the web.";
const legal = "\xa9 {year} {brand} Studio";
const navLinks = [
  { label: "About", group: "studio" },
  { label: "Services", group: "studio" },
  { label: "Contact", group: "studio" },
  { label: "Components", group: "library" },
  { label: "Templates", group: "library" },
  { label: "Framer", group: "library" },
  { label: "X / Twitter", group: "social" },
  { label: "Community", group: "social" },
].map((item) => ({ ...item, group: item.group, link: "", newTab: false }));
const legalLinks = ["Imprint", "Privacy"].map((label) => ({
  label,
  link: "",
  newTab: false,
}));
function linkTarget(raw) {
  if (typeof raw !== "string") return undefined;
  const href = raw.trim();
  if (!href || /[\u0000-\u001f\\]/.test(href) || href.startsWith("//"))
    return undefined;
  if (href.startsWith("/") || href.startsWith("#") || href.startsWith("?"))
    return href;
  try {
    return ["https:", "http:", "mailto:", "tel:"].includes(
      new URL(href).protocol,
    )
      ? href
      : undefined;
  } catch {
    return undefined;
  }
}
function RollingLabel({ text }) {
  return /*#__PURE__*/ _jsxs("span", {
    className: "sf-link-label",
    children: [
      /*#__PURE__*/ _jsx("span", { children: text }),
      /*#__PURE__*/ _jsx("span", { "aria-hidden": "true", children: text }),
    ],
  });
}
function FooterDestination({
  item,
  kind = "",
  children,
  block = false,
  accessibleName,
  tabIndex,
}) {
  const href = linkTarget(item?.link);
  const className = "sf-link " + kind;
  const label =
    typeof children === "string"
      ? children
      : children == null
        ? item?.label
        : undefined;
  const contents =
    label == null
      ? children
      : /*#__PURE__*/ _jsx(RollingLabel, { text: label });
  if (!href) {
    const Tag = block ? "div" : "span";
    return /*#__PURE__*/ _jsx(Tag, {
      className: className,
      children: contents,
    });
  }
  const internal = href.startsWith("/");
  return /*#__PURE__*/ _jsx(internal ? Link : "a", {
    className: className,
    ...(internal ? { to: href } : { href }),
    lang: item?.lang,
    tabIndex: tabIndex,
    "aria-hidden": tabIndex === -1 || undefined,
    "aria-label":
      accessibleName || (children == null ? item?.label : undefined),
    target: item?.newTab ? "_blank" : undefined,
    rel: item?.newTab ? "noopener noreferrer" : undefined,
    children: contents,
  });
}
function useFooterVisibility(root, poster, drawer, staticRender, motion) {
  const [state, setState] = React.useState({
    active: false,
    poster: false,
    drawer: false,
    reduced: true,
  });
  React.useEffect(() => {
    const host = root.current,
      art = poster.current,
      slot = drawer.current;
    if (!host || !art || !slot) return;
    const doc = host.ownerDocument,
      win = doc.defaultView;
    if (!win) return;
    const contactRow = host.querySelector(".sf-index");
    const preference = win.matchMedia("(prefers-reduced-motion: reduce)");
    const seen = new Set();
    function sync() {
      const active = doc.visibilityState === "visible" && seen.has(host);
      const next = {
        active,
        poster: active && seen.has(art),
        drawer:
          active &&
          (seen.has(slot) || Boolean(contactRow && seen.has(contactRow))),
        reduced: preference.matches || !motion,
      };
      setState((old) =>
        old.active === next.active &&
        old.poster === next.poster &&
        old.drawer === next.drawer &&
        old.reduced === next.reduced
          ? old
          : next,
      );
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio > 0)
            seen.add(entry.target);
          else seen.delete(entry.target);
        }
        sync();
      },
      { threshold: [0, 0.001] },
    );
    observer.observe(host);
    observer.observe(art);
    observer.observe(slot);
    if (contactRow) observer.observe(contactRow);
    preference.addEventListener("change", sync);
    doc.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      observer.disconnect();
      preference.removeEventListener("change", sync);
      doc.removeEventListener("visibilitychange", sync);
    };
  }, [root, poster, drawer, staticRender, motion]);
  return state;
} /*
Instrument Serif font license: /fonts/Instrument-Serif-OFL.txt
*/ // Instrument Serif Roman, optically fitted to the impression.
const reliefDefaultTitle =
  "M62.8 191Q46 191 33.4 179.9Q20.8 168.8 13.9 148.6Q7 128.4 7 100.8Q7 74.2 14.6 54.3Q22.2 34.4 35 23.4Q47.8 12.4 63.5 12.4Q72.8 12.4 79.8 14.2Q86.8 16 92.3 18.9Q95 20.6 95 24L95.7 60.7Q95.7 64.8 92.9 64.8Q90.4 64.8 89.8 61.7L87.5 52.7Q82.7 33.9 76.5 26.6Q70.3 19.4 61.6 19.4Q45.8 19.4 35.2 40.3Q24.7 61.2 24.7 100.8Q24.7 127.9 30 146.5Q35.3 165.1 43.8 174.6Q52.3 184 61.9 184Q72.1 184 78.3 177.2Q84.5 170.5 88.9 151.1L91.6 139.3Q92.3 135.6 95.2 136.1Q97.7 136.6 97.7 140.2L96.8 179.4Q96.8 182.8 93.8 184.5Q88.4 187.4 81 189.2Q73.7 191 62.8 191ZM152.3 191Q140.8 191 131.6 182.7Q122.4 174.3 117 159.8Q111.5 145.3 111.5 127.4Q111.5 109.5 117 95.3Q122.4 81 131.7 72.5Q141 64.1 152.3 64.1Q163.9 64.1 173.1 72.5Q182.3 81 187.7 95.3Q193.2 109.5 193.2 127.4Q193.2 145.3 187.8 159.8Q182.5 174.3 173.2 182.7Q163.9 191 152.3 191ZM152.3 185Q175.9 185 175.9 127.4Q175.9 70.1 152.3 70.1Q128.8 70.1 128.8 127.4Q128.8 185 152.3 185ZM235.2 191Q229.6 191 224.3 188.3Q219.1 185.7 215.7 179.9Q212.3 174.1 212.3 164.4L212.3 80.3Q212.3 75.9 211.1 74.2Q209.8 72.5 206.6 72.3L202.8 71.8Q198.9 71.3 198.9 68.7Q198.9 65.5 203.2 65.5L224.3 65.5Q227.7 65.5 227.7 69.2L227.7 159.3Q227.7 170.5 231.7 175.2Q235.7 179.9 242.7 179.9Q249.7 179.9 255.2 175.6Q260.6 171.4 263.9 164.3Q267.2 157.2 267.2 148.7L267.2 80.3Q267.2 75.9 265.9 74.2Q264.7 72.5 261.5 72.3L257.7 71.8Q253.8 71.3 253.8 68.7Q253.8 65.5 258.1 65.5L279.2 65.5Q282.6 65.5 282.6 69.2L282.6 163Q282.6 167.3 283.9 168.9Q285.1 170.5 288.3 170.9L293 171.7Q296 171.9 296 174.1Q296 176.3 292.4 177Q285.3 177.9 281.1 180.8Q276.9 183.7 273.8 187.9Q271.7 190 270.4 190Q268.3 190 268.3 187.1L268.3 176Q268.3 174.1 267.1 173.7Q265.8 173.4 264.5 174.8Q256.1 183.7 249.6 187.4Q243.2 191 235.2 191ZM303.9 188.8Q300.5 188.8 300.5 186.2Q300.5 184 303.5 183.3L306.2 182.8Q311 181.8 312.4 179.8Q313.9 177.7 313.9 172.6L313.9 91.4Q313.9 87.1 312.7 85.5Q311.4 83.9 308.2 83.4L303.5 82.7Q300.5 82.5 300.5 80Q300.5 78.1 304.1 77.4Q311.2 76.2 314.9 73.5Q318.7 70.9 322.7 67Q324.8 64.8 326.1 64.8Q328.2 64.8 328.2 67.7L328.2 78.6Q328.2 80.8 329.7 81.4Q331.1 82 332.9 80Q342 70.9 348.9 67.5Q355.8 64.1 363.6 64.1Q373.8 64.1 379.9 71.7Q386 79.3 386 94.1L386 172.6Q386 177.7 387.5 179.8Q389 181.8 393.7 182.5L398.7 183.3Q401.2 183.7 401.2 186.2Q401.2 188.8 398.5 188.8L360.4 188.8Q357.2 188.8 357.2 186.2Q357.2 183.7 359.7 183.3L362.9 182.8Q367.6 182.1 369.1 179.9Q370.6 177.7 370.6 172.6L370.6 96.7Q370.6 84.9 366.5 80Q362.4 75.2 354.9 75.2Q347.7 75.2 341.9 79.7Q336.1 84.1 332.7 91.5Q329.3 98.9 329.3 107.8L329.3 172.6Q329.3 177.7 330.8 179.9Q332.3 182.1 337 182.5L343.1 183.3Q345.6 183.7 345.6 185.9Q345.6 188.8 342.2 188.8ZM435.8 191Q427.8 191 422.7 185.1Q417.6 179.2 417.6 165.6L417.6 75.2Q417.6 72.3 414.9 72.3L408.3 72.3Q404.7 72.3 404.7 69.4Q404.7 67.5 406.8 66Q414.2 60.5 418.8 54.1Q423.3 47.6 426.7 36.5Q428.3 31.4 430.6 31.4Q433.1 31.4 433.1 35.3L433.1 62.2Q433.1 65.5 436.2 65.5L451 65.5Q454.6 65.5 454.6 68.9Q454.6 72.3 451 72.3L436.2 72.3Q433.1 72.3 433.1 75.7L433.1 165.9Q433.1 171.2 434.6 174.2Q436.2 177.2 440.5 177.2Q445.3 177.2 448.4 172.1Q451.4 167.1 452.3 155.7Q452.8 152.3 455.3 152.3Q458 152.3 458 155.9Q457.3 174.6 450.9 182.8Q444.4 191 435.8 191ZM503 191Q492.1 191 483.5 183.3Q474.9 175.5 469.8 161.4Q464.7 147.2 464.7 128.6Q464.7 109.5 469.9 95Q475.1 80.5 484.2 72.3Q493.3 64.1 504.4 64.1Q517.7 64.1 526 75.8Q534.3 87.5 534.3 113.9Q534.3 121.9 528.6 121.9L485.5 121.9Q481 121.9 481 127.4Q481 153 488 165.9Q495.1 178.7 506 178.7Q514.6 178.7 520 172.1Q525.5 165.6 528.9 150.1Q529.5 147.5 531.8 147.5Q534.5 147.5 533.8 152.3Q530.2 173.8 522.3 182.4Q514.3 191 503 191ZM484.9 115.8L507.8 115.8Q518.6 115.8 518.6 103.7Q518.6 88 515 79.1Q511.4 70.1 504.1 70.1Q495.3 70.1 489.3 81Q483.3 91.9 481.5 111.9Q481 115.8 484.9 115.8ZM573.4 81Q582.7 64.1 595.9 64.1Q603.3 64.1 607 68.8Q610.6 73.5 610.6 79.3Q610.6 83.9 608.4 86.8Q606.3 89.7 601.8 89.7Q598.1 89.7 596.4 87.9Q594.7 86.1 593.7 83.7Q592.7 81.2 591.3 79.4Q590 77.6 586.8 77.6Q582.7 77.6 579.1 82.8Q575.4 88 573.1 96.7Q570.7 105.4 570.7 116.5L570.7 172.6Q570.7 177.7 572.2 179.9Q573.6 182.1 578.4 182.5L584.5 183.3Q587 183.7 587 185.9Q587 188.8 583.6 188.8L545.3 188.8Q541.9 188.8 541.9 186.2Q541.9 184 544.8 183.3L547.6 182.8Q552.3 181.8 553.8 179.8Q555.3 177.7 555.3 172.6L555.3 91.4Q555.3 87.1 554 85.5Q552.8 83.9 549.6 83.4L544.8 82.7Q541.9 82.5 541.9 80Q541.9 78.1 545.5 77.4Q552.5 76.2 556.3 73.5Q560 70.9 564.1 67Q566.2 64.8 567.5 64.8Q569.6 64.8 569.6 67.7L569.6 80.8Q569.6 82.5 570.9 82.8Q572.3 83.2 573.4 81ZM630 172.6L630 78.1Q630 72.3 624.5 72.3L619.3 72.3Q616.6 72.3 616.6 69.9Q616.6 67.5 619.3 67.2Q630 66 630 57.3L630 55.9Q630 43.3 633.5 32.4Q637 21.5 643.7 14.8Q650.4 8 660.1 8Q669.2 8 675.3 13.6Q681.5 19.1 681.5 26.9Q681.5 31.4 679.3 33.7Q677.1 36 673.5 36Q669 36 667.1 32.9Q665.1 29.8 664 25.8Q662.9 21.8 661.2 18.6Q659.5 15.5 655.2 15.5Q650.6 15.5 648 20.9Q645.4 26.4 645.4 41.4L645.4 62.6Q645.4 65.5 648.1 65.5L667.6 65.5Q671 65.5 671 68.9Q671 72.3 667.6 72.3L648.1 72.3Q645.4 72.3 645.4 75.2L645.4 172.6Q645.4 177.7 646.9 179.6Q648.3 181.6 653.1 182.1L665.1 183.3Q667.6 183.7 667.6 185.9Q667.6 188.8 664.2 188.8L617.1 188.8Q613.7 188.8 613.7 186.2Q613.7 183.5 616.6 183.3L622.3 182.8Q627 182.3 628.5 180Q630 177.7 630 172.6ZM720.5 191Q708.9 191 699.7 182.7Q690.5 174.3 685.1 159.8Q679.6 145.3 679.6 127.4Q679.6 109.5 685.1 95.3Q690.5 81 699.8 72.5Q709.1 64.1 720.5 64.1Q732 64.1 741.2 72.5Q750.4 81 755.8 95.3Q761.3 109.5 761.3 127.4Q761.3 145.3 755.9 159.8Q750.6 174.3 741.3 182.7Q732 191 720.5 191ZM720.5 185Q744 185 744 127.4Q744 70.1 720.5 70.1Q696.9 70.1 696.9 127.4Q696.9 185 720.5 185ZM800.3 81Q809.6 64.1 822.7 64.1Q830.2 64.1 833.8 68.8Q837.5 73.5 837.5 79.3Q837.5 83.9 835.3 86.8Q833.1 89.7 828.6 89.7Q825 89.7 823.3 87.9Q821.6 86.1 820.6 83.7Q819.5 81.2 818.2 79.4Q816.8 77.6 813.6 77.6Q809.6 77.6 805.9 82.8Q802.3 88 799.9 96.7Q797.5 105.4 797.5 116.5L797.5 172.6Q797.5 177.7 799 179.9Q800.5 182.1 805.3 182.5L811.4 183.3Q813.9 183.7 813.9 185.9Q813.9 188.8 810.5 188.8L772.2 188.8Q768.7 188.8 768.7 186.2Q768.7 184 771.7 183.3L774.4 182.8Q779.2 181.8 780.7 179.8Q782.1 177.7 782.1 172.6L782.1 91.4Q782.1 87.1 780.9 85.5Q779.6 83.9 776.5 83.4L771.7 82.7Q768.7 82.5 768.7 80Q768.7 78.1 772.4 77.4Q779.4 76.2 783.1 73.5Q786.9 70.9 791 67Q793 64.8 794.4 64.8Q796.4 64.8 796.4 67.7L796.4 80.8Q796.4 82.5 797.8 82.8Q799.1 83.2 800.3 81ZM842.7 188.8Q839.3 188.8 839.3 186.2Q839.3 184 842.2 183.3L844.9 182.8Q849.7 181.8 851.2 179.8Q852.6 177.7 852.6 172.6L852.6 91.4Q852.6 87.1 851.4 85.5Q850.2 83.9 847 83.4L842.2 82.7Q839.3 82.5 839.3 80Q839.3 78.1 842.9 77.4Q849.9 76.2 853.7 73.5Q857.4 70.9 861.5 67Q863.5 64.8 864.9 64.8Q866.9 64.8 866.9 67.7L866.9 78.6Q866.9 80.3 868.3 81.1Q869.7 82 871.2 80.3Q880.5 70.9 887.5 67.5Q894.4 64.1 901.4 64.1Q908 64.1 913.1 67.8Q918.2 71.6 920.7 79.1Q921.3 81 923 81.4Q924.7 81.7 926.3 80Q935.6 70.9 942.4 67.5Q949.2 64.1 956.3 64.1Q965.8 64.1 971.8 71.7Q977.8 79.3 977.8 94.1L977.8 172.6Q977.8 177.7 979.3 179.8Q980.8 181.8 985.5 182.5L990.5 183.3Q993 183.7 993 186.2Q993 188.8 990.3 188.8L951.5 188.8Q948.3 188.8 948.3 186.2Q948.3 183.7 950.8 183.3L954 182.8Q959.2 182.1 960.8 179.9Q962.4 177.7 962.4 172.6L962.4 96.7Q962.4 84.9 958.4 80Q954.5 75.2 947.7 75.2Q940.8 75.2 935.3 79.7Q929.7 84.1 926.3 91.5Q922.9 98.9 922.9 107.8L922.9 172.6Q922.9 177.7 924.5 179.8Q926.1 181.8 931.1 182.5L936.1 183.3Q938.6 183.7 938.6 186.2Q938.6 188.8 935.9 188.8L897.3 188.8Q894.1 188.8 894.1 186.2Q894.1 183.7 896.6 183.3L899.8 182.8Q904.6 182.1 906 179.9Q907.5 177.7 907.5 172.6L907.5 96.7Q907.5 84.9 903.5 80Q899.6 75.2 892.8 75.2Q886 75.2 880.4 79.7Q874.9 84.1 871.5 91.5Q868.1 98.9 868.1 107.8L868.1 172.6Q868.1 177.7 869.5 179.9Q871 182.1 875.8 182.5L881.9 183.3Q884.4 183.7 884.4 185.9Q884.4 188.8 881 188.8Z";
const reliefFontMetrics = {
  0: [46, 3.6, -73, 38.8, 73.9],
  1: [24.9, 0.5, -73.5, 23.4, 73.5],
  2: [40.4, 2, -73, 35.8, 73],
  3: [37.1, 2, -73, 32.1, 73.9],
  4: [39.3, 1, -72, 36.9, 72],
  5: [38.2, 1, -74.5, 34.2, 75.4],
  6: [40.4, 3.6, -73, 34, 73.9],
  7: [36.4, 1.8, -72, 34.2, 72],
  8: [43.3, 2.8, -73, 37.7, 73.9],
  9: [40.2, 2.6, -73, 34, 73.9],
  " ": [17, 0, 0, 0, 0],
  "!": [23.7, 6.4, -75, 10.5, 75.9],
  '"': [37.1, 7.2, -73.1, 22.8, 24.2],
  "#": [63.5, 2, -72, 59.5, 72],
  $: [41.7, 4.1, -83, 33.6, 93.9],
  "%": [59, 3, -73, 53, 74],
  "&": [57.9, 3.2, -73.3, 56.2, 74.2],
  "'": [23.3, 7.2, -73.1, 8.9, 24.2],
  "(": [34, 7, -75.2, 23.2, 86],
  ")": [34, 3.8, -75.2, 23.2, 86],
  "*": [44.4, 7.1, -75, 30.2, 33.4],
  "+": [53.1, 6, -59, 41.1, 43.7],
  ",": [21.7, 5.3, -9.6, 11, 25.9],
  "-": [43, 8.2, -29.3, 26.6, 3.4],
  ".": [21.3, 5.4, -9.6, 10.5, 10.5],
  "/": [25.8, 1, -79, 23.9, 92],
  ":": [21.3, 5.4, -47.6, 10.5, 48.5],
  ";": [21.7, 5.3, -47.6, 11, 63.9],
  "<": [53.1, 6, -53.4, 41.1, 33.6],
  "=": [53.1, 6, -48.8, 41.1, 23.4],
  ">": [53.1, 6, -53.4, 41.1, 33.6],
  "?": [31.7, 2.8, -75, 25.7, 75.9],
  "@": [66, 4, -58, 58, 66.1],
  A: [45.7, -1.8, -73, 49.3, 73],
  B: [47.8, 1.9, -72, 43.1, 72],
  C: [48, 4, -73, 40, 73.9],
  D: [53, 1.9, -72, 47.1, 72],
  E: [45.3, 1.9, -72, 40.1, 72],
  F: [40.8, 1.9, -72, 37, 72],
  G: [52.1, 4, -73, 46.1, 73.9],
  H: [54.6, 1.9, -72, 50.8, 72],
  I: [24.9, 1.9, -72, 21.1, 72],
  J: [24.9, -5.6, -72, 28.6, 93.5],
  K: [49.6, 1.9, -72, 49.7, 72],
  L: [41.3, 1.9, -72, 37.5, 72],
  M: [66.5, 1.4, -72, 63.7, 72],
  N: [54, 1.6, -72, 50.8, 72.9],
  O: [54, 4, -73, 46, 73.9],
  P: [46.6, 1.9, -72, 42.3, 72],
  Q: [54, 4, -73, 50, 94.5],
  R: [51.3, 1.9, -72, 50.4, 72.9],
  S: [40.7, 4.1, -73, 33.6, 73.9],
  T: [46.1, 1.2, -73.5, 43.8, 73.5],
  U: [53.6, 2.2, -72, 50.2, 72.9],
  V: [45.7, -1.8, -72, 49.3, 73],
  W: [65.1, -1.8, -72, 68.7, 73],
  X: [54.6, 2, -72, 50.7, 72],
  Y: [47.7, -1.8, -72, 51.3, 72],
  Z: [42.7, 1.8, -74, 38.3, 74],
  "[": [32.5, 8.6, -74, 17.9, 83.8],
  "\\": [25.8, 1, -79, 23.9, 92],
  "]": [32.5, 6, -74, 17.9, 83.8],
  "^": [43.3, 6.1, -74, 31.1, 25.6],
  _: [37.6, 1.5, 7.5, 34.6, 3.4],
  "`": [35.4, 6, -74, 23.4, 15.7],
  a: [39.9, 2.4, -51.6, 37, 52.5],
  b: [44.3, 0.5, -74, 39.8, 74.9],
  c: [33.9, 2.3, -51.6, 29.4, 52.5],
  d: [45.7, 3, -74, 42.2, 74.9],
  e: [35.5, 2.3, -51.6, 30.7, 52.5],
  f: [28.8, 1.3, -74.8, 29.9, 74.8],
  g: [40.2, 1.4, -59.8, 38, 81.3],
  h: [47, 1.5, -74, 44.4, 74],
  i: [22.3, 1.5, -71, 19.7, 71],
  j: [21.5, -6.3, -71, 22.6, 92.5],
  k: [45.1, 1.5, -74, 43.6, 74],
  l: [22, 0.8, -74, 20.2, 74],
  m: [70.4, 1.5, -51.6, 67.8, 51.6],
  n: [47, 1.5, -51.6, 44.4, 51.6],
  o: [40.8, 2.3, -51.6, 36, 52.5],
  p: [44.4, 1.2, -51.6, 40.2, 72.1],
  q: [44.2, 3, -51.6, 40.2, 72.1],
  r: [31.8, 1.5, -51.6, 30.3, 51.6],
  s: [30.8, 2.8, -51.6, 25.2, 52.5],
  t: [25.9, 1, -65.1, 23.5, 66],
  u: [45.4, 1.1, -51, 42.8, 51.9],
  v: [39.3, -1.4, -51, 41.5, 51.9],
  w: [59.7, -1.4, -51, 61.9, 51.9],
  x: [38.5, -0.8, -51, 39.7, 51],
  y: [40.1, -1.4, -51, 42.3, 71.5],
  z: [35.3, 1.5, -53.4, 32.4, 53.4],
  "{": [31.8, 4, -74, 21.8, 83.6],
  "|": [25.2, 11, -79, 3.2, 92],
  "}": [31.8, 6, -74, 21.8, 83.6],
  "~": [53.1, 6.1, -41.6, 40.7, 11.7],
  "\xa0": [17, 0, 0, 0, 0],
  "\xa1": [23.7, 6.8, -52, 10.5, 73.5],
  "\xa2": [33.9, 2.3, -61.6, 29.4, 72.5],
  "\xa3": [52, 4, -73, 45.6, 73.9],
  "\xa5": [51.3, 0, -72, 51.3, 72],
  "\xa7": [37.6, 4.1, -73, 30.5, 85.9],
  "\xa8": [40.9, 6, -70.6, 28.9, 10.1],
  "\xa9": [83, 4, -73.5, 75, 75],
  "\xaa": [36.4, 3.4, -73, 29.6, 36.7],
  "\xab": [41.2, 5.5, -42.4, 28.6, 34.6],
  "\xae": [83, 4, -73.5, 75, 75],
  "\xaf": [41.1, 6, -67.5, 29.1, 3.9],
  "\xb0": [42.6, 7, -73.5, 28.6, 28.6],
  "\xb4": [35.4, 6, -74, 23.4, 15.7],
  "\xb6": [51.6, 2.4, -72, 47.3, 85],
  "\xb7": [10.5, 0, -42.1, 10.5, 10.5],
  "\xb8": [30.1, 6, -1.2, 18.1, 22.7],
  "\xba": [36.8, 4, -73, 28.8, 36.7],
  "\xbb": [41.2, 7.2, -42.4, 28.6, 34.6],
  "\xbf": [31.7, 3.2, -52, 25.7, 73.5],
  "\xc0": [45.7, -1.8, -95, 49.3, 95],
  "\xc1": [45.7, -1.8, -95, 49.3, 95],
  "\xc2": [45.7, -1.8, -95, 49.3, 95],
  "\xc3": [45.7, -1.8, -92.8, 49.3, 92.8],
  "\xc4": [45.7, -1.8, -91.6, 49.3, 91.6],
  "\xc5": [45.7, -1.8, -98.6, 49.3, 98.6],
  "\xc6": [77.8, -1.8, -72, 76.3, 72],
  "\xc7": [48, 4, -73, 40, 94.5],
  "\xc8": [45.3, 1.9, -95, 40.1, 95],
  "\xc9": [45.3, 1.9, -95, 40.1, 95],
  "\xca": [45.3, 1.9, -95, 40.1, 95],
  "\xcb": [45.3, 1.9, -91.6, 40.1, 91.6],
  "\xcc": [24.9, 0.7, -95, 23.4, 95],
  "\xcd": [24.9, 0.8, -95, 23.4, 95],
  "\xce": [24.9, -3.2, -95, 31.3, 95],
  "\xcf": [24.9, -2, -91.6, 28.9, 91.6],
  "\xd0": [53, 1.9, -72, 47.1, 72],
  "\xd1": [54, 1.6, -92.8, 50.8, 93.7],
  "\xd2": [54, 4, -95, 46, 95.9],
  "\xd3": [54, 4, -95, 46, 95.9],
  "\xd4": [54, 4, -95, 46, 95.9],
  "\xd5": [54, 4, -92.8, 46, 93.7],
  "\xd6": [54, 4, -91.6, 46, 92.5],
  "\xd7": [53.1, 8.5, -55.2, 36.2, 36.2],
  "\xd8": [54, 4, -79, 46, 85],
  "\xd9": [53.6, 2.2, -95, 50.2, 95.9],
  "\xda": [53.6, 2.2, -95, 50.2, 95.9],
  "\xdb": [53.6, 2.2, -95, 50.2, 95.9],
  "\xdc": [53.6, 2.2, -91.6, 50.2, 92.5],
  "\xdd": [47.7, -1.8, -95, 51.3, 95],
  "\xde": [46.6, 1.9, -72, 42.3, 72],
  "\xdf": [44.3, 1.3, -74.8, 41.8, 75.7],
  "\xe0": [39.9, 2.4, -74, 37, 74.9],
  "\xe1": [39.9, 2.4, -74, 37, 74.9],
  "\xe2": [39.9, 2.4, -74, 37, 74.9],
  "\xe3": [39.9, 2.4, -71.8, 37, 72.7],
  "\xe4": [39.9, 2.4, -70.6, 37, 71.5],
  "\xe5": [39.9, 2.4, -77.6, 37, 78.5],
  "\xe6": [57.3, 2.4, -51.6, 52.4, 52.5],
  "\xe7": [33.9, 2.3, -51.6, 29.4, 73.1],
  "\xe8": [35.5, 2.3, -74, 30.7, 74.9],
  "\xe9": [35.5, 2.3, -74, 30.7, 74.9],
  "\xea": [35.5, 2.3, -74, 32.6, 74.9],
  "\xeb": [35.5, 2.3, -70.6, 31.4, 71.5],
  "\xec": [22.3, -0.6, -74, 23.4, 74],
  "\xed": [22.3, -0.5, -74, 23.4, 74],
  "\xee": [22.3, -4.5, -74, 31.3, 74],
  "\xef": [22.3, -3.3, -70.6, 28.9, 70.6],
  "\xf0": [40.4, 2.8, -75.1, 34, 76],
  "\xf1": [47, 1.5, -71.8, 44.4, 71.8],
  "\xf2": [40.8, 2.3, -74, 36, 74.9],
  "\xf3": [40.8, 2.3, -74, 36, 74.9],
  "\xf4": [40.8, 2.3, -74, 36, 74.9],
  "\xf5": [40.8, 2.3, -71.8, 36, 72.7],
  "\xf6": [40.8, 2.3, -70.6, 36, 71.5],
  "\xf7": [53.1, 6, -59, 41.1, 43.7],
  "\xf8": [40.8, 2.3, -56, 36, 61],
  "\xf9": [45.4, 1.1, -74, 42.8, 74.9],
  "\xfa": [45.4, 1.1, -74, 42.8, 74.9],
  "\xfb": [45.4, 1.1, -74, 42.8, 74.9],
  "\xfc": [45.4, 1.1, -70.6, 42.8, 71.5],
  "\xfd": [40.1, -1.4, -74, 42.3, 94.5],
  "\xfe": [44.4, 1.1, -74, 40.3, 94.5],
  "\xff": [40.1, -1.4, -70.6, 42.3, 91.1],
  Ă: [45.7, -1.8, -94, 49.3, 94],
  ı: [22.3, 1.5, -51.3, 19.7, 51.3],
  Œ: [75.3, 4, -72.9, 68, 73.8],
  œ: [63.9, 2.3, -51.6, 59.1, 52.5],
  ˆ: [43.3, 6, -74, 31.3, 15.8],
  "˜": [45.2, 6.2, -71.8, 32.7, 12.1],
  "‐": [43, 8.2, -29.3, 26.6, 3.4],
  "–": [51, 8.2, -29.3, 34.6, 3.4],
  "—": [72, 8.2, -29.3, 55.6, 3.4],
  "‘": [16.6, 2.4, -79, 11, 22.8],
  "’": [16.6, 3.2, -73, 11, 22.8],
  "“": [31.6, -1.6, -79, 26, 22.8],
  "”": [31.6, 3.2, -73, 26, 22.8],
  "‚": [16.6, 3.2, -9.6, 11, 22.8],
  "„": [31.6, 3.2, -9.6, 26, 22.8],
  "•": [30.1, 7.2, -44.9, 15.8, 15.7],
  "…": [53.3, 5.4, -9.6, 42.5, 10.5],
  "‹": [26.2, 5.5, -42.4, 13.6, 34.6],
  "›": [26.2, 7.2, -42.4, 13.6, 34.6],
  "€": [49.5, 1, -73, 44.5, 73.9],
  "™": [57.1, 2.4, -72.7, 51.9, 32.4],
  "−": [53.1, 6, -38.8, 41.1, 3.4],
};
const reliefFontRule =
  `@font-face{font-family:CounterformImpression;src:url("${impressionFont}") format("woff2");font-weight:400;font-style:normal;font-display:swap}`;
function reliefLine(word) {
  let x = 0,
    left = Infinity,
    right = -Infinity,
    top = Infinity,
    bottom = -Infinity;
  const positions = [];
  for (const char of Array.from(word)) {
    const metric = reliefFontMetrics[char];
    if (!metric) return null;
    positions.push(Math.round(x * 100) / 100);
    const [advance, bearing, cap, width, height] = metric;
    if (width && height) {
      left = Math.min(left, x + bearing);
      right = Math.max(right, x + bearing + width);
      top = Math.min(top, cap);
      bottom = Math.max(bottom, cap + height);
    }
    x += advance - 0.75;
  }
  return Number.isFinite(top)
    ? {
        positions: positions.join(" "),
        box: { x: left, y: top, width: right - left, height: bottom - top },
      }
    : null;
}
function ReliefType({ word, id }) {
  const run = React.useMemo(
    () => (word === "Counterform" ? null : reliefLine(word)),
    [word],
  );
  const node = React.useRef(null);
  const [measured, setMeasured] = React.useState(null);
  React.useEffect(() => {
    const text = node.current;
    if (!text || run) return;
    let connected = true;
    const fit = () => {
      if (!connected) return;
      const b = text.getBBox();
      if (b.width && b.height)
        setMeasured({ word, x: b.x, y: b.y, width: b.width, height: b.height });
    };
    fit();
    const fonts = text.ownerDocument.fonts;
    if (fonts) fonts.load("100px CounterformImpression", word).then(fit, fit);
    return () => {
      connected = false;
    };
  }, [word, run]);
  if (word === "Counterform")
    return /*#__PURE__*/ _jsx("path", { id: id, d: reliefDefaultTitle });
  const b =
    run?.box ??
    (measured?.word === word
      ? measured
      : {
          x: -2,
          y: -87,
          width: Math.max(35, Array.from(word).length * 64),
          height: 105,
        });
  const sx = Math.min(
    986 / Math.max(1, b.width),
    (1.53 * 183) / Math.max(1, b.height),
  );
  const sy = Math.min(
    183 / Math.max(1, b.height),
    (1.87 * 986) / Math.max(1, b.width),
  );
  const transform =
    "matrix(" +
    [
      sx,
      0,
      0,
      sy,
      (1e3 - b.width * sx) / 2 - b.x * sx,
      (200 - b.height * sy) / 2 - b.y * sy,
    ].join(" ") +
    ")";
  return /*#__PURE__*/ _jsxs(_Fragment, {
    children: [
      /*#__PURE__*/ _jsx("style", { children: reliefFontRule }),
      /*#__PURE__*/ _jsx("g", {
        id: id,
        transform: transform,
        children: /*#__PURE__*/ _jsx("text", {
          ref: node,
          x: run?.positions ?? 0,
          y: "0",
          fontSize: "100",
          fontWeight: "400",
          fontStyle: "normal",
          fontFamily:
            'CounterformImpression, Georgia, "Times New Roman", serif',
          xmlSpace: "preserve",
          style: {
            fontKerning: run ? "none" : "auto",
            fontVariantLigatures: run ? "none" : "normal",
            whiteSpace: "pre",
          },
          children: word,
        }),
      }),
    ],
  });
} // Relief lighting is calculated from the negative height of the die. Comparing the
// local lamp with the same lamp over a flat sheet keeps unpressed paper untouched.
const reliefLuminance = "0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0";
const reliefFilterArea = {
  y: -12,
  height: 224,
  filterUnits: "userSpaceOnUse",
  colorInterpolationFilters: "sRGB",
};
function ReliefWalls({ ink, paper }) {
  return /*#__PURE__*/ _jsxs(_Fragment, {
    children: [
      /*#__PURE__*/ _jsx("feFlood", { floodColor: ink, result: "wallTone" }),
      /*#__PURE__*/ _jsx("feComposite", {
        in: "wallTone",
        in2: "shadow",
        operator: "in",
        result: "occlusion",
      }),
      /*#__PURE__*/ _jsx("feFlood", {
        floodColor: "#fffdf8",
        style: { floodColor: "color-mix(in srgb, " + paper + " 12%, white)" },
        result: "paperLight",
      }),
      /*#__PURE__*/ _jsx("feComposite", {
        in: "paperLight",
        in2: "bright",
        operator: "in",
        result: "bounce",
      }),
      /*#__PURE__*/ _jsxs("feMerge", {
        children: [
          /*#__PURE__*/ _jsx("feMergeNode", { in: "occlusion" }),
          /*#__PURE__*/ _jsx("feMergeNode", { in: "bounce" }),
        ],
      }),
    ],
  });
}
function ReliefWord({ word, active, reduced, paper, ink }) {
  const label = word.trim().normalize("NFC") || "Counterform";
  const uid = "cf-relief-" + React.useId().replace(/[^a-z0-9-]/gi, "");
  const shape = "#" + uid + "-shape";
  const surface = React.useRef(null);
  const aperture = React.useRef(null);
  const localLayer = React.useRef(null);
  const localFilter = React.useRef(null);
  const reliefHeight = React.useRef(null);
  const lamp = React.useRef(null);
  const flatLamp = React.useRef(null);
  React.useEffect(() => {
    const host = surface.current;
    const win = host?.ownerDocument.defaultView;
    if (!host || !win || !active || reduced) return;
    let frame = 0,
      previous = 0,
      hold = 0,
      requested = 0,
      amount = 0;
    let x = 500,
      y = 104,
      nextX = 500,
      nextY = 104,
      located = false;
    let lastLampX = NaN,
      lastLampY = NaN;
    let sample = null;
    function tick(now) {
      frame = 0;
      const dt = previous ? Math.min(45, now - previous) : 16.7;
      previous = now;
      if (sample) {
        const b = host.getBoundingClientRect();
        if (b.width && b.height) {
          nextX = Math.max(
            0,
            Math.min(1e3, ((sample.x - b.left) * 1e3) / b.width),
          );
          nextY = Math.max(
            0,
            Math.min(200, ((sample.y - b.top) * 200) / b.height),
          );
          if (!located) {
            x = nextX;
            y = nextY;
            located = true;
          }
        }
        sample = null;
      }
      const follow = 1 - Math.exp(-dt / 72);
      x += (nextX - x) * follow;
      y += (nextY - y) * follow;
      const moving = Math.abs(x - nextX) + Math.abs(y - nextY) > 0.13;
      if (!moving) {
        x = nextX;
        y = nextY;
      }
      const level = now < hold ? 1 : requested;
      amount += (level - amount) * (1 - Math.exp(-dt / (level ? 83 : 145)));
      if (Math.abs(level - amount) < 0.0025) amount = level;
      if (x !== lastLampX || y !== lastLampY) {
        const across = (x - 500) / 500,
          down = (y - 100) / 100;
        const lightX = x + 88 * across - 24,
          lightY = y + 45 * down - 66;
        const elevation = 57 + 15 * Math.abs(down);
        for (const light of [lamp.current, flatLamp.current]) {
          light?.setAttribute("x", lightX.toFixed(2));
          light?.setAttribute("y", lightY.toFixed(2));
          light?.setAttribute("z", elevation.toFixed(2));
        }
        reliefHeight.current?.setAttribute(
          "surfaceScale",
          String(-(10.6 - 2.2 * Math.abs(down))),
        );
        localFilter.current?.setAttribute(
          "x",
          String(Math.max(-12, Math.min(536, x - 238))),
        );
        aperture.current?.setAttribute(
          "transform",
          "translate(" + x.toFixed(2) + " " + y.toFixed(2) + ")",
        );
        lastLampX = x;
        lastLampY = y;
      }
      aperture.current?.setAttribute("opacity", String(amount));
      if (amount > 0) localLayer.current?.removeAttribute("display");
      else {
        localLayer.current?.setAttribute("display", "none");
        located = false;
      }
      if (amount !== level || now < hold || (moving && amount > 0))
        frame = win.requestAnimationFrame(tick);
      else previous = 0;
    }
    function wake() {
      if (!frame) frame = win.requestAnimationFrame(tick);
    }
    function point(e) {
      requested = 1;
      sample = { x: e.clientX, y: e.clientY };
      wake();
    }
    function down(e) {
      if (e.pointerType === "touch") hold = win.performance.now() + 165;
      point(e);
    }
    function leave() {
      requested = 0;
      wake();
    }
    function up(e) {
      if (e.pointerType !== "mouse") leave();
    }
    function cancel() {
      hold = 0;
      leave();
    }
    host.addEventListener("pointerenter", point);
    host.addEventListener("pointermove", point);
    host.addEventListener("pointerdown", down);
    host.addEventListener("pointerup", up);
    host.addEventListener("pointerleave", leave);
    host.addEventListener("pointercancel", cancel);
    return () => {
      win.cancelAnimationFrame(frame);
      host.removeEventListener("pointerenter", point);
      host.removeEventListener("pointermove", point);
      host.removeEventListener("pointerdown", down);
      host.removeEventListener("pointerup", up);
      host.removeEventListener("pointerleave", leave);
      host.removeEventListener("pointercancel", cancel);
      aperture.current?.setAttribute("opacity", "0");
      localLayer.current?.setAttribute("display", "none");
    };
  }, [active, reduced]);
  return /*#__PURE__*/ _jsxs("svg", {
    ref: surface,
    className: "sf-wordmark sf-relief-word",
    role: "img",
    "aria-label": label,
    width: "1000",
    height: "200",
    viewBox: "0 0 1000 200",
    preserveAspectRatio: "none",
    style: {
      display: "block",
      width: "100%",
      height: "auto",
      userSelect: "none",
      overflow: "visible",
    },
    children: [
      /*#__PURE__*/ _jsxs("defs", {
        children: [
          /*#__PURE__*/ _jsx(ReliefType, { id: uid + "-shape", word: label }),
          /*#__PURE__*/ _jsxs("filter", {
            id: uid + "-rest",
            x: "-12",
            width: "1024",
            ...reliefFilterArea,
            children: [
              /*#__PURE__*/ _jsx("feGaussianBlur", {
                in: "SourceAlpha",
                stdDeviation: "2.2",
                result: "shoulder",
              }),
              /*#__PURE__*/ _jsx("feComponentTransfer", {
                in: "shoulder",
                result: "die",
                children: /*#__PURE__*/ _jsx("feFuncA", {
                  type: "table",
                  tableValues: "0 .025 .21 .64 .93 1",
                }),
              }),
              /*#__PURE__*/ _jsx("feDiffuseLighting", {
                in: "die",
                surfaceScale: "-3.5",
                diffuseConstant: "1",
                lightingColor: "white",
                result: "daylight",
                children: /*#__PURE__*/ _jsx("feDistantLight", {
                  azimuth: "222",
                  elevation: "35",
                }),
              }),
              /*#__PURE__*/ _jsx("feColorMatrix", {
                in: "daylight",
                type: "matrix",
                values: "0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -.78 0 0 0 .448",
                result: "shadow",
              }),
              /*#__PURE__*/ _jsx("feColorMatrix", {
                in: "daylight",
                type: "matrix",
                values: "0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.34 0 0 0 -.768",
                result: "bright",
              }),
              /*#__PURE__*/ _jsx(ReliefWalls, { ink: ink, paper: paper }),
            ],
          }),
          /*#__PURE__*/ _jsxs("filter", {
            ref: localFilter,
            id: uid + "-rake",
            x: "262",
            width: "476",
            ...reliefFilterArea,
            children: [
              /*#__PURE__*/ _jsx("feGaussianBlur", {
                in: "SourceAlpha",
                stdDeviation: "3.15",
                result: "shoulder",
              }),
              /*#__PURE__*/ _jsx("feComponentTransfer", {
                in: "shoulder",
                result: "die",
                children: /*#__PURE__*/ _jsx("feFuncA", {
                  type: "table",
                  tableValues: "0 .025 .21 .64 .93 1",
                }),
              }),
              /*#__PURE__*/ _jsx("feDiffuseLighting", {
                ref: reliefHeight,
                in: "die",
                surfaceScale: "-10.6",
                diffuseConstant: "1",
                lightingColor: "white",
                result: "cut",
                children: /*#__PURE__*/ _jsx("fePointLight", {
                  ref: lamp,
                  x: "476",
                  y: "34",
                  z: "57",
                }),
              }),
              /*#__PURE__*/ _jsx("feFlood", {
                floodOpacity: "0",
                result: "flat",
              }),
              /*#__PURE__*/ _jsx("feDiffuseLighting", {
                in: "flat",
                surfaceScale: "0",
                diffuseConstant: "1",
                lightingColor: "white",
                result: "sheet",
                children: /*#__PURE__*/ _jsx("fePointLight", {
                  ref: flatLamp,
                  x: "476",
                  y: "34",
                  z: "57",
                }),
              }),
              /*#__PURE__*/ _jsx("feColorMatrix", {
                in: "cut",
                type: "matrix",
                values: reliefLuminance,
                result: "cutLuminance",
              }),
              /*#__PURE__*/ _jsx("feColorMatrix", {
                in: "sheet",
                type: "matrix",
                values: reliefLuminance,
                result: "sheetLuminance",
              }),
              /*#__PURE__*/ _jsx("feComposite", {
                in: "sheetLuminance",
                in2: "cutLuminance",
                operator: "arithmetic",
                k2: "1.48",
                k3: "-1.48",
                result: "shadow",
              }),
              /*#__PURE__*/ _jsx("feComposite", {
                in: "cutLuminance",
                in2: "sheetLuminance",
                operator: "arithmetic",
                k2: "1.75",
                k3: "-1.75",
                result: "bright",
              }),
              /*#__PURE__*/ _jsx(ReliefWalls, { ink: ink, paper: paper }),
            ],
          }),
          /*#__PURE__*/ _jsxs("radialGradient", {
            id: uid + "-reach",
            children: [
              /*#__PURE__*/ _jsx("stop", { offset: ".38", stopColor: "white" }),
              /*#__PURE__*/ _jsx("stop", {
                offset: "1",
                stopColor: "white",
                stopOpacity: "0",
              }),
            ],
          }),
          /*#__PURE__*/ _jsx("mask", {
            id: uid + "-beam",
            maskUnits: "userSpaceOnUse",
            x: "-12",
            y: "-12",
            width: "1024",
            height: "224",
            style: { maskType: "alpha" },
            children: /*#__PURE__*/ _jsx("g", {
              ref: aperture,
              opacity: "0",
              children: /*#__PURE__*/ _jsx("ellipse", {
                rx: "222",
                ry: "159",
                fill: "url(#" + uid + "-reach)",
              }),
            }),
          }),
        ],
      }),
      /*#__PURE__*/ _jsx("rect", {
        width: "1000",
        height: "200",
        fill: "transparent",
      }),
      /*#__PURE__*/ _jsx("use", { href: shape, fill: ink, opacity: ".13" }),
      /*#__PURE__*/ _jsx("use", {
        href: shape,
        pointerEvents: "none",
        filter: "url(#" + uid + "-rest)",
      }),
      /*#__PURE__*/ _jsxs("g", {
        ref: localLayer,
        display: "none",
        mask: "url(#" + uid + "-beam)",
        pointerEvents: "none",
        children: [
          /*#__PURE__*/ _jsx("rect", {
            x: "-12",
            y: "-12",
            width: "1024",
            height: "224",
            fill: paper,
            opacity: ".88",
          }),
          /*#__PURE__*/ _jsx("use", { href: shape, fill: ink, opacity: ".18" }),
          /*#__PURE__*/ _jsx("use", {
            href: shape,
            filter: "url(#" + uid + "-rake)",
          }),
        ],
      }),
    ],
  });
}
const cutStockGrain =
  grain;
const planeRadians = Math.PI / 180;
const planeMix = (a, b, t) => a + (b - a) * t;
function planeEase(a, b, t) {
  const f = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return f * f * (3 - 2 * f);
}
function planeCubic(a, b, c, d, t) {
  const s = 1 - t;
  return a * s * s * s + 3 * b * s * s * t + 3 * c * s * t * t + d * t * t * t;
}
function planeTangent(a, b, c, d, t) {
  const s = 1 - t;
  return 3 * ((b - a) * s * s + 2 * (c - b) * s * t + (d - c) * t * t);
}
function planeMixAngle(a, b, t) {
  return a + (((((b - a + 540) % 360) + 360) % 360) - 180) * t;
}
function planeCurve(a, b, c, d, t) {
  return {
    x: planeCubic(a.x, b.x, c.x, d.x, t),
    y: planeCubic(a.y, b.y, c.y, d.y, t),
    vx: planeTangent(a.x, b.x, c.x, d.x, t),
    vy: planeTangent(a.y, b.y, c.y, d.y, t),
  };
}
function dispatchPlanePose(seat, target, progress, open = 1) {
  const t = Math.max(0, Math.min(1, progress)),
    travel = planeEase(0, 1, t);
  const charge = planeEase(0.63, 1, open);
  const airborne = planeEase(0.175, 0.405, t);
  const len = Math.max(1, seat.length),
    dx = target.x - seat.x,
    dy = target.y - seat.y;
  const distance = Math.max(1, Math.hypot(dx, dy));
  const start = seat.angle * planeRadians,
    finish = target.angle * planeRadians; // The projected tip has a continuous tangent through departure and arrival.
  // Let the short phone route run wide enough that the wings can roll into it.
  const push = Math.min(len * 0.54, distance * 0.46),
    glide = Math.min(0.55 * len, 0.42 * distance); // The folio stops beneath the loose sheet. Its first few millimetres follow
  // the drawer towards the viewer before the folded wings find their heading.
  const out = {
    x: seat.x + Math.cos(start) * push * 0.8,
    y: seat.y + Math.sin(start) * push * 0.83 + len * 0.22,
  };
  const into = {
    x: target.x - Math.cos(finish) * glide,
    y: target.y - Math.sin(finish) * glide,
  };
  const projected = planeCurve(seat, out, into, target, travel);
  const sampled = (u) =>
    planeCurve(seat, out, into, target, Math.max(0, Math.min(1, u)));
  const look = sampled(travel + 0.065),
    wake = sampled(travel - 0.065);
  const direction = Math.atan2(look.y - wake.y, look.x - wake.x) / planeRadians; // A short mobile arc can turn its path much faster than a folded sheet
  // can yaw. The fuselage lags the tangent, then settles on its final line.
  const trim = planeMixAngle(
    seat.angle,
    target.angle,
    planeEase(0.17, 0.93, t),
  );
  const drift = planeMixAngle(trim, direction, 1) - trim;
  const steering = planeEase(0.105, 0.48, t) * (1 - planeEase(0.55, 0.97, t));
  const heading = trim + 51 * Math.tanh(drift / 62) * steering; // Curvature of the ground path gives the sign of the bank. The two short
  // lead-in windows pick up the nose and ease the keel onto the destination.
  const before = sampled(travel - 0.1),
    after = sampled(travel + 0.1);
  const beforeAngle = Math.atan2(before.vy, before.vx) / planeRadians;
  const afterAngle = Math.atan2(after.vy, after.vx) / planeRadians;
  const turning = planeMixAngle(beforeAngle, afterAngle, 1) - beforeAngle;
  const envelope = Math.sin(Math.PI * travel);
  const bank = Math.tanh(turning / 36) * 18 * envelope * airborne;
  const release = Math.sin(Math.PI * planeEase(0, 0.47, t)),
    flare = Math.sin(Math.PI * planeEase(0.66, 0.99, t)); // The blue tongue supports the tail. Its last crease first takes up its
  // travel and nudges the sheet along its own axis, then the wings carry it.
  const nudge =
    charge * planeEase(0.035, 0.205, t) * (1 - planeEase(0.22, 0.49, t));
  const lift =
    nudge * len * 0.014 +
    airborne *
      (Math.max(0, envelope) *
        Math.min(0.34 * len, Math.max(0.18 * len, 0.35 * distance)) +
        0.069 * len * release);
  const supportPitch =
    charge *
    (3.8 + 1.45 * Math.sin(Math.PI * planeEase(0, 0.2, t))) *
    (1 - airborne);
  const fromSeat = Math.hypot(projected.x - seat.x, projected.y - seat.y);
  const toLink = Math.hypot(projected.x - target.x, projected.y - target.y);
  const range = fromSeat / Math.max(0.01, fromSeat + toLink);
  const resizing = planeEase(0.077, 0.972, range),
    length = planeMix(seat.length, target.length, resizing);
  const nose = heading * planeRadians;
  const massX =
    0.32 *
    (length * Math.cos(nose) -
      planeMix(
        seat.length * Math.cos(start),
        target.length * Math.cos(finish),
        resizing,
      ));
  const massY =
    0.32 *
    (length * Math.sin(nose) -
      planeMix(
        seat.length * Math.sin(start),
        target.length * Math.sin(finish),
        resizing,
      )); // Slight wing compliance while lifting and a small compression on landing.
  const spread = 0.17 + envelope * 0.72 + release * 0.12 - flare * 0.095;
  return {
    x: projected.x + massX,
    y: projected.y + massY - lift,
    length,
    angle: heading,
    pitch:
      supportPitch + airborne * (-4.1 * release - 2.7 * envelope) + 2.1 * flare,
    roll: bank,
    spread,
    lift,
    t,
    charge,
  };
}
const dpDot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const dpCross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const dpSub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
function dpUnit(v) {
  const n = Math.hypot(...v) || 1;
  return [v[0] / n, v[1] / n, v[2] / n];
}
function dpHinge(p, axis, rad) {
  const c = Math.cos(rad),
    s = Math.sin(rad),
    d = dpDot(axis, p) * (1 - c),
    v = dpCross(axis, p);
  return [
    p[0] * c + v[0] * s + axis[0] * d,
    p[1] * c + v[1] * s + axis[1] * d,
    p[2] * c + v[2] * s + axis[2] * d,
  ];
}
const dpEye = [0, Math.sqrt(1 - 0.635 ** 2), 0.635];
const dpLight = dpUnit([-0.52, -0.49, 0.83]);
const dpAx = [1, 0, 0];
const dpZero = [0, 0, 0];
function dpPath(points, closed = true) {
  return (
    "M" +
    points.map((p) => p.x.toFixed(2) + " " + p.y.toFixed(2)).join("L") +
    (closed ? "Z" : "")
  );
}
function dispatchFrame(pose) {
  const a = pose.angle * planeRadians,
    yaw = Math.atan2(-Math.sin(a) / dpEye[2], -Math.cos(a));
  const cy = Math.cos(yaw),
    sy = Math.sin(yaw),
    cr = Math.cos(pose.roll * planeRadians),
    sr = Math.sin(pose.roll * planeRadians);
  const cp = Math.cos(pose.pitch * planeRadians),
    sp = Math.sin(pose.pitch * planeRadians);
  const spin = (v) => {
    const side = v[1] * cr - v[2] * sr,
      up = v[1] * sr + v[2] * cr,
      aft = v[0] * cp - up * sp;
    return [aft * cy - side * sy, aft * sy + side * cy, v[0] * sp + up * cp];
  };
  const ortho = (p) => {
    const f = 1 / (1 - dpDot(p, dpEye) * 0.04);
    return { x: p[0] * f, y: (p[1] * dpEye[2] - p[2] * dpEye[1]) * f };
  }; // Keep one lens and a solid folded sheet through the turn. A nose-on view
  // naturally foreshortens the plane, including the outline of its shadow.
  const scale = Math.max(0.01, pose.length);
  const paint = (p) => {
    const q = ortho(p);
    return { x: pose.x + q.x * scale, y: pose.y + q.y * scale };
  };
  const cast = (p) => {
    const q = ortho([p[0] + p[2] * 0.29, p[1] + p[2] * 0.45, 0]);
    return {
      x: pose.x + q.x * scale + pose.lift * 0.21,
      y: pose.y + q.y * scale + pose.lift * 1.08,
    };
  };
  return { spin, paint, cast, scale };
} // Both layers project the same point on the folded keel. While the paper is on
// the die-cut tongue its contact edge has exactly the same position as the tail.
function FolioLaunchTongue({ id, seat, target, open, progress }) {
  const charge = planeEase(0.63, 1, open);
  const follow = 1 - planeEase(0.195, 0.44, progress);
  const tracked =
    progress < 0.165
      ? progress
      : 0.165 + 0.055 * (1 - Math.exp(-((progress - 0.165) / 0.055)));
  const base = dispatchFrame(dispatchPlanePose(seat, seat, 0, 0));
  const carriage = follow
    ? dispatchFrame(dispatchPlanePose(seat, target, tracked, open))
    : base;
  const project = (frame, point) => frame.paint(frame.spin(point));
  const sheet = (x, y, z = 0) => project(base, [x, y, z]);
  const mix = (a, b, k) => ({
    x: planeMix(a.x, b.x, k),
    y: planeMix(a.y, b.y, k),
  });
  const toe = (side) =>
    mix(sheet(0.681, side), project(carriage, [0.681, side, 0]), follow);
  const contact = toe(0),
    length = seat.length;
  const folding = charge * (1 - planeEase(0.035, 0.239, progress));
  const lit = Math.min(
    1,
    folding + Math.sin(Math.PI * planeEase(0, 0.36, progress)) * 0.53,
  );
  const rootLeft = sheet(1.115, 0.16),
    rootRight = sheet(1.1, 0.466);
  const toeLeft = toe(-0.083),
    toeRight = toe(0.124);
  const restingLeft = sheet(0.681, -0.083),
    restingRight = sheet(0.681, 0.124);
  const lift = (point, n) => ({ x: point.x, y: point.y - length * n });
  const ridge = (root, end) =>
    lift(mix(root, end, 0.355 + 0.159 * folding), 0.004 + 0.11 * folding);
  const ridgeLeft = ridge(rootLeft, toeLeft),
    ridgeRight = ridge(rootRight, toeRight);
  const shoulder = (root, end) =>
    lift(mix(root, end, 0.802), 0.002 + 0.018 * folding);
  const shoulderLeft = shoulder(rootLeft, toeLeft),
    shoulderRight = shoulder(rootRight, toeRight);
  const perimeter = dpPath([
    rootLeft,
    ridgeLeft,
    shoulderLeft,
    toeLeft,
    toeRight,
    shoulderRight,
    ridgeRight,
    rootRight,
  ]); // A three-sided incision leaves the fourth side continuous with the folder.
  // The tiny rounded tips are from the cutting die and stay put as the strip rises.
  const xy = (pt) => pt.x.toFixed(2) + " " + pt.y.toFixed(2);
  const cut =
    "M" +
    xy(rootLeft) +
    " L" +
    xy(mix(restingLeft, rootLeft, 0.048)) +
    " Q" +
    xy(restingLeft) +
    " " +
    xy(mix(restingLeft, restingRight, 0.11)) +
    " L" +
    xy(mix(restingRight, restingLeft, 0.11)) +
    " Q" +
    xy(restingRight) +
    " " +
    xy(mix(restingRight, rootRight, 0.047)) +
    " L" +
    xy(rootRight);
  const slit = cut + "Z";
  const knee = dpPath([rootLeft, ridgeLeft, ridgeRight, rootRight]),
    leaf = dpPath([ridgeLeft, shoulderLeft, shoulderRight, ridgeRight]);
  const lip = dpPath([shoulderLeft, toeLeft, toeRight, shoulderRight]);
  const ref = (suffix) => "url(#" + id + "-" + suffix + ")";
  const shade = (ratio, baseColor) =>
    "color-mix(in srgb,var(--sf-enamel,#354bc2) " +
    ratio +
    "%," +
    baseColor +
    ")";
  return /*#__PURE__*/ _jsxs("g", {
    "aria-hidden": "true",
    pointerEvents: "none",
    "data-folio-spring": "",
    "data-contact-x": contact.x.toFixed(2),
    "data-contact-y": contact.y.toFixed(2),
    children: [
      /*#__PURE__*/ _jsxs("defs", {
        children: [
          /*#__PURE__*/ _jsxs("linearGradient", {
            id: id + "-spring-knee",
            children: [
              /*#__PURE__*/ _jsx("stop", { stopColor: shade(47, "#5e678d") }),
              /*#__PURE__*/ _jsx("stop", {
                offset: "1",
                stopColor: shade(46, "#263657"),
              }),
            ],
          }),
          /*#__PURE__*/ _jsxs("linearGradient", {
            id: id + "-spring-leaf",
            x1: ".06",
            x2: ".93",
            y1: ".1",
            y2: ".68",
            children: [
              /*#__PURE__*/ _jsx("stop", { stopColor: shade(66, "#a2b7e2") }),
              /*#__PURE__*/ _jsx("stop", {
                offset: ".45",
                stopColor: shade(60, "#7181ab"),
              }),
              /*#__PURE__*/ _jsx("stop", {
                offset: "1",
                stopColor: shade(55, "#414c75"),
              }),
            ],
          }),
        ],
      }),
      /*#__PURE__*/ _jsx("path", {
        d: slit,
        fill: shade(30, "#101722"),
        opacity: 0.04 + 0.8 * lit,
      }),
      /*#__PURE__*/ _jsx("path", {
        d: cut,
        fill: "none",
        stroke: "#1a2340",
        strokeWidth: ".97",
        strokeLinejoin: "round",
        opacity: 0.42 + 0.28 * lit,
      }),
      /*#__PURE__*/ _jsx("path", {
        d: cut,
        fill: "none",
        stroke: "#a4b0cf",
        strokeWidth: ".65",
        transform: "translate(.1 .84)",
        opacity: 0.26 + 0.36 * lit,
      }),
      /*#__PURE__*/ _jsx("path", {
        d: perimeter,
        fill: shade(44, "#344267"),
        stroke: "#19233e",
        strokeWidth: ".9",
        strokeLinejoin: "round",
        opacity: lit,
        "data-folio-tongue": "",
      }),
      /*#__PURE__*/ _jsx("path", {
        d: knee,
        fill: ref("spring-knee"),
        opacity: 0.036 + 0.93 * lit,
      }),
      /*#__PURE__*/ _jsx("path", {
        d: leaf,
        fill: ref("spring-leaf"),
        opacity: 0.035 + 0.965 * lit,
      }),
      /*#__PURE__*/ _jsx("path", {
        d: lip,
        fill: shade(57, "#8796bd"),
        opacity: 0.022 + 0.94 * lit,
      }),
      /*#__PURE__*/ _jsx("path", {
        d: perimeter,
        fill: ref("gl-fiber"),
        opacity: 0.1 * lit,
        style: { mixBlendMode: "multiply" },
      }),
      /*#__PURE__*/ _jsx("path", {
        d: dpPath([ridgeLeft, ridgeRight], false),
        fill: "none",
        stroke: shade(28, "#c9d1bd"),
        strokeWidth: ".84",
        opacity: 0.07 + 0.7 * lit,
      }),
      /*#__PURE__*/ _jsx("path", {
        d: dpPath([shoulderLeft, shoulderRight], false),
        fill: "none",
        stroke: shade(35, "#b2bbaa"),
        strokeWidth: ".55",
        opacity: 0.025 + 0.52 * lit,
      }),
      /*#__PURE__*/ _jsx("path", {
        d: dpPath([toeLeft, toeRight], false),
        fill: "none",
        stroke: "#ded7bd",
        strokeWidth: ".97",
        opacity: 0.115 + 0.74 * lit,
        "data-folio-contact": "",
      }),
    ],
  });
}
function dispatchPlaneMesh(pose) {
  const { spin, paint, cast, scale } = dispatchFrame(pose);
  const panels = [];
  for (const side of [-1, 1]) {
    const prefix = side < 0 ? "far" : "near",
      sgn = side < 0 ? -1 : 1;
    const fold =
      planeMix(side < 0 ? 54 : 49, side < 0 ? 58 : 55, pose.spread) *
      sgn *
      planeRadians;
    const wing =
      planeMix(side < 0 ? 2.6 : 3.4, side < 0 ? 6.8 : 5.8, pose.spread) *
      sgn *
      planeRadians;
    const ridge = [0.864, 0.118 * sgn, 0],
      edgeAxis = dpUnit(ridge);
    const foldPoint = (p, outer = false) =>
      spin(dpHinge(outer ? dpHinge(p, edgeAxis, wing - fold) : p, dpAx, fold));
    const cutRoot = [0.735, 0, 0];
    const cutTip = [
      side < 0 ? 1.009 : 1.017,
      (side < 0 ? 0.38 : 0.393) * sgn,
      0,
    ];
    const n = dpZero,
      c = foldPoint(cutRoot),
      r = foldPoint(ridge),
      e = foldPoint(cutTip, true); // The edge is cut from a single sheet. The 1–2 mm curl at the trailing
    // corners produces a second facet that also carries the doubled cut.
    const trailing = [0.984, cutTip[1] * 0.845, -0.004];
    const liftedTip = [cutTip[0] - 0.045, cutTip[1] * 0.953, 0.007];
    const q = foldPoint(trailing, true),
      k = foldPoint(liftedTip, true);
    const board = (role, key, points, crease, wing) => {
      const pts = side < 0 ? [...points].reverse() : points;
      const normal = dpUnit(
        dpCross(dpSub(pts[1], pts[0]), dpSub(pts[2], pts[0])),
      );
      panels.push({
        key: prefix + key,
        role,
        pts,
        normal,
        crease,
        wing,
        depth: pts.reduce((a, p) => a + dpDot(p, dpEye), 0) / pts.length,
      });
    };
    board("keel", "-v", [n, c, r], [n, r]);
    const along = (p, k) => [p[0] * k, p[1] * k, p[2] * k];
    const hinge = along(r, side < 0 ? 0.47 : 0.5),
      margin = along(k, side < 0 ? 0.73 : 0.76);
    board("wing", "-leaf", [n, r, q, k], [n, r], {
      ply: [n, hinge, margin],
      score: [hinge, margin],
      across: [along(r, 0.65), along(k, 0.65)],
      cut: [n, k],
      ink:
        side > 0
          ? [
              foldPoint([0.821, 0.244, 0], true),
              foldPoint([0.93, 0.278, 0], true),
            ]
          : undefined,
    });
    board("tip", "-curl", [q, e, k]);
    const cc = foldPoint([cutRoot[0], 0, -0.003]);
    const rr = foldPoint([ridge[0], ridge[1], -0.004]);
    const qq = foldPoint(
      [trailing[0] + 0.0015, trailing[1] * 1.0005, trailing[2] - 0.003],
      true,
    );
    const ee = foldPoint([cutTip[0] + 0.002, cutTip[1] * 1.002, -0.004], true);
    board("hem", "-keel-cut", [c, cc, rr, r]);
    board("hem", "-stack", [r, rr, qq, q]);
    board("hem", "-tip-cut", [q, qq, ee, e]);
  }
  const surfaces = panels.filter((p) => p.role !== "hem");
  const outlinePt = surfaces.flatMap((p) => p.pts.map(paint));
  const left = Math.min(...outlinePt.map((p) => p.x)),
    top = Math.min(...outlinePt.map((p) => p.y));
  const right = Math.max(...outlinePt.map((p) => p.x)),
    bottom = Math.max(...outlinePt.map((p) => p.y));
  const outline = (p, project) => {
    const pts = p.pts.map(project); // Winding changes during a bank. Paint union shadows without pinholes.
    const area = pts.reduce((sum, k, i) => {
      const j = pts[(i + 1) % pts.length];
      return sum + k.x * j.y - j.x * k.y;
    }, 0);
    return dpPath(area < 0 ? pts.reverse() : pts);
  };
  const faces = panels
    .sort((a, b) => a.depth - b.depth)
    .map((panel) => {
      const top = dpDot(panel.normal, dpEye) >= 0;
      const light = dpDot(panel.normal, dpLight) * (top ? 1 : -1);
      const shade =
        panel.role === "hem"
          ? 0
          : Math.min(
              0.54,
              Math.max(
                0,
                (0.91 - light) * (panel.role === "keel" ? 0.64 : 0.39),
              ),
            );
      return {
        key: panel.key,
        d: dpPath(panel.pts.map(paint)),
        material: panel.role === "hem" ? "edge" : top ? panel.role : "reverse",
        shade,
        crease: panel.crease ? dpPath(panel.crease.map(paint), false) : null,
        wing: panel.wing
          ? {
              ply: dpPath(panel.wing.ply.map(paint)),
              score: dpPath(panel.wing.score.map(paint), false),
              across: panel.wing.across.map(paint),
              cut: dpPath(panel.wing.cut.map(paint), false),
              ink: panel.wing.ink
                ? dpPath(panel.wing.ink.map(paint), false)
                : undefined,
            }
          : null,
      };
    }); // As the lever picks up the tail, only the front part of the keel
  // still touches the folder; the cast shadow covers the lifted portion.
  const touchLength = 0.731 / (1 + Math.max(0, pose.pitch) * 0.28);
  const projectVertex = (v) => {
    const point = paint(v),
      castPoint = cast(v);
    return {
      ...point,
      shadeX: castPoint.x,
      shadeY: castPoint.y,
      height:
        pose.lift + (v[2] * scale * dpEye[1]) / (1 - dpDot(v, dpEye) * 0.04),
    };
  };
  const contactLine = [dpZero, spin([touchLength, 0, 0])].map(projectVertex);
  const spine = dpPath(
    contactLine.map((v) => ({ x: v.shadeX, y: v.shadeY })),
    false,
  );
  const tiles = surfaces.map((panel) => panel.pts.map(projectVertex));
  const ground = tiles.flat();
  const castX = Math.min(...ground.map((v) => v.shadeX)),
    castY = Math.min(...ground.map((v) => v.shadeY));
  const castBounds = {
    x: castX,
    y: castY,
    w: Math.max(...ground.map((v) => v.shadeX)) - castX,
    h: Math.max(...ground.map((v) => v.shadeY)) - castY,
  };
  return {
    faces,
    spine,
    contactLine,
    tiles,
    castBounds,
    floorAtNose: pose.y + pose.lift,
    lift: pose.lift,
    scale,
    hit: surfaces.map((p) => outline(p, paint)).join(""),
    shadow: surfaces.map((p) => outline(p, cast)).join(""),
    blur: Math.max(0.64, scale * 0.009 + pose.lift * 0.118),
    contactWidth: Math.max(1.3, scale * 0.027),
    bounds: { x: left, y: top, w: right - left, h: bottom - top },
  };
}
function dispatchCut(vertices, distance) {
  // Intersect the physical sheet with the receiver plane. New vertices carry
  // both camera and light projections so the wing and its shadow agree.
  const result = [];
  let a = vertices[vertices.length - 1];
  if (!a) return result;
  let da = distance(a);
  for (const b of vertices) {
    const db = distance(b);
    if (da < 0 !== db < 0) {
      const f = da / (da - db);
      result.push({
        x: planeMix(a.x, b.x, f),
        y: planeMix(a.y, b.y, f),
        shadeX: planeMix(a.shadeX, b.shadeX, f),
        shadeY: planeMix(a.shadeY, b.shadeY, f),
        height: planeMix(a.height, b.height, f),
      });
    }
    if (db >= 0) result.push(b);
    a = b;
    da = db;
  }
  return result;
}
function dispatchReceivers(mesh, rim, rise, seatY, targetY) {
  const span = targetY - seatY;
  const route = Math.abs(span) < 1 ? 1 : (mesh.floorAtNose - seatY) / span; // The curve connects two supports at different physical heights: the
  // archive floor and the top of the footer on which the note finally rests.
  const datum = rise * planeEase(0.08, 0.89, route),
    deckOffset = datum - rise;
  const deckPieces = [],
    bodyPieces = [];
  const field = (v) => v.height + deckOffset + 0.3;
  let whollyAbove = true;
  for (const tile of mesh.tiles) {
    const high = dispatchCut(tile, field);
    if (tile.some((v) => field(v) < 0)) whollyAbove = false;
    if (high.length < 3) continue;
    deckPieces.push(high.map((v) => ({ x: v.shadeX, y: v.shadeY })));
    const near = dispatchCut(high, (v) => v.y - rim + 0.12);
    if (near.length >= 3) bodyPieces.push(near);
  }
  const union = (parts) =>
    parts
      .map((points) => {
        const area = points.reduce((sum, p, i) => {
          const q = points[(i + 1) % points.length];
          return sum + p.x * q.y - q.x * p.y;
        }, 0);
        return dpPath(area < 0 ? [...points].reverse() : points);
      })
      .join("");
  const contact = dispatchCut(mesh.contactLine, field);
  const frontSpine = contact.length
    ? dpPath(
        contact.map((v) => ({ x: v.shadeX, y: v.shadeY })),
        false,
      )
    : "";
  return {
    whollyAbove,
    frontBody: union(bodyPieces),
    frontShadow: union(deckPieces),
    frontSpine,
    datum,
    deckOffset,
  };
}
function DispatchShadow({
  id,
  mesh,
  d = mesh.shadow,
  spine = mesh.spine,
  offset = 0,
}) {
  if (!d) return null;
  const b = mesh.castBounds;
  const blur = Math.max(0.56, mesh.blur + offset * 0.115),
    pad = Math.ceil(blur * 3.4 + 2);
  const proximity = Math.exp(
    -Math.max(0, mesh.lift + offset) / Math.max(2.2, mesh.scale * 0.041),
  );
  return /*#__PURE__*/ _jsxs("g", {
    "aria-hidden": "true",
    pointerEvents: "none",
    transform: offset
      ? "translate(" + 0.21 * offset + " " + 1.08 * offset + ")"
      : undefined,
    children: [
      /*#__PURE__*/ _jsxs("defs", {
        children: [
          /*#__PURE__*/ _jsx("filter", {
            id: id + "-blur",
            filterUnits: "userSpaceOnUse",
            x: b.x - pad,
            y: b.y - pad,
            width: b.w + 2 * pad,
            height: b.h + 2 * pad,
            children: /*#__PURE__*/ _jsx("feGaussianBlur", {
              stdDeviation: blur.toFixed(2),
            }),
          }),
          /*#__PURE__*/ _jsx("filter", {
            id: id + "-contact",
            filterUnits: "userSpaceOnUse",
            x: b.x - 9,
            y: b.y - 9,
            width: b.w + 18,
            height: b.h + 18,
            children: /*#__PURE__*/ _jsx("feGaussianBlur", {
              stdDeviation: ".92",
            }),
          }),
        ],
      }),
      /*#__PURE__*/ _jsx("path", {
        d: d,
        fill: "#141726",
        opacity: 0.135 + 0.095 * proximity,
        filter: "url(#" + id + "-blur)",
      }),
      spine &&
        proximity > 0.012 &&
        /*#__PURE__*/ _jsx("path", {
          d: spine,
          fill: "none",
          stroke: "#1d2130",
          strokeWidth: mesh.contactWidth,
          strokeLinecap: "round",
          opacity: 0.52 * proximity,
          filter: "url(#" + id + "-contact)",
        }),
    ],
  });
}
function FolioFlightLayers({
  id,
  seat,
  target,
  progress,
  open,
  mesh,
  w,
  top,
  depth,
  edge,
  carried,
}) {
  const plane = { id: id + "-wing", seat, target, progress, open, mesh },
    mouth = "url(#" + id + "-mouth)";
  if (carried)
    return /*#__PURE__*/ _jsx("g", {
      clipPath: mouth,
      children: /*#__PURE__*/ _jsxs("g", {
        transform: "translate(" + seat.x + " " + seat.y + ")",
        children: [
          /*#__PURE__*/ _jsx(DispatchShadow, {
            id: id + "-floor-shade",
            mesh: mesh,
          }),
          /*#__PURE__*/ _jsx(DispatchGlider, { ...plane, layer: "body" }),
        ],
      }),
    });
  const rim = top + depth,
    rise = Math.min(21, Math.max(12, edge * 0.315));
  const r = dispatchReceivers(mesh, rim, rise, seat.y, target.y);
  const receiverHeight = Math.max(
    edge + 12,
    mesh.bounds.y + mesh.bounds.h - rim + mesh.scale + 50,
  );
  const deck = /*#__PURE__*/ _jsx("rect", {
    x: 0,
    y: rim,
    width: w,
    height: receiverHeight,
  });
  return /*#__PURE__*/ _jsxs("g", {
    children: [
      /*#__PURE__*/ _jsxs("defs", {
        children: [
          /*#__PURE__*/ _jsx("clipPath", {
            id: id + "-deck-receiver",
            children: deck,
          }),
          /*#__PURE__*/ _jsxs("clipPath", {
            id: id + "-visible-sheet",
            children: [
              /*#__PURE__*/ _jsx("path", {
                d: folioMouthPath(w, depth),
                transform: "translate(0 " + top + ")",
              }),
              r.whollyAbove
                ? deck
                : r.frontBody
                  ? /*#__PURE__*/ _jsx("path", { d: r.frontBody })
                  : null,
            ],
          }),
        ],
      }),
      /*#__PURE__*/ _jsx("g", {
        clipPath: mouth,
        "data-folio-shadow-floor": "",
        children: /*#__PURE__*/ _jsx(DispatchShadow, {
          id: id + "-floor-shade",
          mesh: mesh,
          offset: r.datum,
        }),
      }),
      r.frontShadow &&
        /*#__PURE__*/ _jsx("g", {
          clipPath: "url(#" + id + "-deck-receiver)",
          "data-folio-shadow-front": "",
          children: /*#__PURE__*/ _jsx(DispatchShadow, {
            id: id + "-front-shade",
            mesh: mesh,
            offset: r.deckOffset,
            d: r.frontShadow,
            spine: r.frontSpine,
          }),
        }),
      /*#__PURE__*/ _jsx("g", {
        clipPath: "url(#" + id + "-visible-sheet)",
        "data-folio-rim-occlusion": "",
        children: /*#__PURE__*/ _jsx(DispatchGlider, {
          ...plane,
          layer: "body",
        }),
      }),
    ],
  });
}
function dispatchLandingBounds(target) {
  const box = dispatchPlaneMesh(dispatchPlanePose(target, target, 1)).bounds;
  const marginX = Math.max(3, (26 - box.w) * 0.5),
    marginY = Math.max(3, (26 - box.h) * 0.5);
  return {
    x: box.x - marginX,
    y: box.y - marginY,
    w: box.w + 2 * marginX,
    h: box.h + 2 * marginY,
  };
}
const DispatchGliderDefs = /*#__PURE__*/ React.memo(
  function DispatchGliderDefs({ id }) {
    return /*#__PURE__*/ _jsxs("defs", {
      children: [
        /*#__PURE__*/ _jsxs("linearGradient", {
          id: id + "-gl-wing",
          x1: ".05",
          y1: ".96",
          x2: ".89",
          y2: ".05",
          children: [
            /*#__PURE__*/ _jsx("stop", { stopColor: "#dedbd0" }),
            /*#__PURE__*/ _jsx("stop", { offset: ".31", stopColor: "#f6f0de" }),
            /*#__PURE__*/ _jsx("stop", { offset: ".78", stopColor: "#faf5e9" }),
            /*#__PURE__*/ _jsx("stop", { offset: "1", stopColor: "#e5e0d4" }),
          ],
        }),
        /*#__PURE__*/ _jsxs("linearGradient", {
          id: id + "-gl-keel",
          x1: ".07",
          y1: ".20",
          x2: ".97",
          y2: ".66",
          children: [
            /*#__PURE__*/ _jsx("stop", { stopColor: "#bfbfaf" }),
            /*#__PURE__*/ _jsx("stop", { offset: ".58", stopColor: "#e3dfcf" }),
            /*#__PURE__*/ _jsx("stop", { offset: "1", stopColor: "#e2ddc9" }),
          ],
        }),
        /*#__PURE__*/ _jsxs("linearGradient", {
          id: id + "-gl-reverse",
          x1: ".22",
          y1: "1",
          x2: ".8",
          y2: "0",
          children: [
            /*#__PURE__*/ _jsx("stop", { stopColor: "#d4d4c9" }),
            /*#__PURE__*/ _jsx("stop", { offset: ".7", stopColor: "#efece3" }),
            /*#__PURE__*/ _jsx("stop", { offset: "1", stopColor: "#e4e1d4" }),
          ],
        }),
        /*#__PURE__*/ _jsxs("linearGradient", {
          id: id + "-gl-tip",
          x1: ".15",
          y1: ".08",
          x2: ".62",
          y2: "1",
          children: [
            /*#__PURE__*/ _jsx("stop", { stopColor: "#faf4e5" }),
            /*#__PURE__*/ _jsx("stop", { offset: "1", stopColor: "#d5d2c7" }),
          ],
        }),
        /*#__PURE__*/ _jsx("pattern", {
          id: id + "-gl-fiber",
          width: "72",
          height: "72",
          patternUnits: "userSpaceOnUse",
          children: /*#__PURE__*/ _jsx("image", {
            href: cutStockGrain,
            width: "72",
            height: "72",
          }),
        }),
        /*#__PURE__*/ _jsxs("linearGradient", {
          id: id + "-gl-edge",
          children: [
            /*#__PURE__*/ _jsx("stop", { stopColor: "#b0acab" }),
            /*#__PURE__*/ _jsx("stop", { offset: ".56", stopColor: "#aaa9a7" }),
            /*#__PURE__*/ _jsx("stop", {
              offset: "1",
              stopColor:
                "color-mix(in srgb,var(--sf-enamel,#354bc2) 46%,#747b8c)",
            }),
          ],
        }),
      ],
    });
  },
);
function DispatchGlider({
  id,
  seat,
  target,
  progress,
  layer,
  mesh: provided,
  open = 1,
}) {
  const mesh = React.useMemo(
    () =>
      provided ??
      dispatchPlaneMesh(dispatchPlanePose(seat, target, progress, open)),
    [
      provided,
      seat.x,
      seat.y,
      seat.length,
      seat.angle,
      target.x,
      target.y,
      target.length,
      target.angle,
      progress,
      open,
    ],
  );
  const paint = (type) => "url(#" + id + "-gl-" + type + ")";
  if (layer === "shadow")
    return /*#__PURE__*/ _jsx(DispatchShadow, {
      id: id + "-shade",
      mesh: mesh,
    });
  const roof =
    (0.055 + 0.43 * (1 - planeEase(0.16, 0.91, open))) *
    (1 - planeEase(0.02, 0.39, progress));
  return /*#__PURE__*/ _jsxs("g", {
    "aria-hidden": "true",
    pointerEvents: "none",
    "data-dispatch-glider": "",
    children: [
      mesh.faces.map((f) =>
        /*#__PURE__*/ _jsxs(
          "g",
          {
            children: [
              /*#__PURE__*/ _jsx("path", {
                d: f.d,
                fill: paint(f.material),
                stroke: paint(f.material),
                strokeWidth: f.material === "edge" ? 0 : 0.24,
                strokeLinejoin: "round",
              }),
              f.shade > 0.003 &&
                /*#__PURE__*/ _jsx("path", {
                  d: f.d,
                  fill: "#484956",
                  opacity: f.shade,
                }),
              f.wing &&
                /*#__PURE__*/ _jsxs(_Fragment, {
                  children: [
                    /*#__PURE__*/ _jsx("defs", {
                      children: /*#__PURE__*/ _jsxs("linearGradient", {
                        id: id + "-" + f.key + "-bend",
                        gradientUnits: "userSpaceOnUse",
                        x1: f.wing.across[0].x,
                        y1: f.wing.across[0].y,
                        x2: f.wing.across[1].x,
                        y2: f.wing.across[1].y,
                        children: [
                          /*#__PURE__*/ _jsx("stop", {
                            stopColor: "#454753",
                            stopOpacity: ".24",
                          }),
                          /*#__PURE__*/ _jsx("stop", {
                            offset: ".18",
                            stopColor: "#66636a",
                            stopOpacity: ".10",
                          }),
                          /*#__PURE__*/ _jsx("stop", {
                            offset: ".59",
                            stopColor: "#fff9e9",
                            stopOpacity: ".055",
                          }),
                          /*#__PURE__*/ _jsx("stop", {
                            offset: "1",
                            stopColor: "#fff9e9",
                            stopOpacity: ".20",
                          }),
                        ],
                      }),
                    }),
                    /*#__PURE__*/ _jsx("path", {
                      d: f.d,
                      fill: "url(#" + id + "-" + f.key + "-bend)",
                    }),
                    /*#__PURE__*/ _jsx("path", {
                      d: f.wing.ply,
                      fill: "#fff8df",
                      opacity: ".13",
                    }),
                    f.wing.ink &&
                      /*#__PURE__*/ _jsx("path", {
                        d: f.wing.ink,
                        fill: "none",
                        stroke: "var(--sf-enamel,#354bc2)",
                        opacity: ".84",
                        strokeWidth: Math.max(0.63, mesh.scale * 0.0068),
                        strokeLinecap: "butt",
                      }),
                    /*#__PURE__*/ _jsx("path", {
                      d: f.wing.score,
                      fill: "none",
                      stroke: "#8c867a",
                      opacity: ".34",
                      strokeWidth: ".54",
                    }),
                    /*#__PURE__*/ _jsx("path", {
                      d: f.wing.cut,
                      fill: "none",
                      stroke: "#716d68",
                      opacity: ".28",
                      strokeWidth: Math.min(
                        0.9,
                        Math.max(0.52, mesh.scale * 0.0043),
                      ),
                    }),
                  ],
                }),
              f.crease &&
                /*#__PURE__*/ _jsx("path", {
                  d: f.crease,
                  fill: "none",
                  stroke: f.material === "wing" ? "#fffaf0" : "#686a72",
                  strokeWidth: f.material === "wing" ? 0.72 : 0.55,
                  opacity: f.material === "wing" ? 0.57 : 0.31,
                }),
            ],
          },
          f.key,
        ),
      ),
      /*#__PURE__*/ _jsx("path", {
        d: mesh.hit,
        fill: paint("fiber"),
        opacity: ".087",
        style: { mixBlendMode: "multiply" },
      }),
      roof > 0.001 &&
        /*#__PURE__*/ _jsx("path", {
          d: mesh.hit,
          fill: "#1c2944",
          opacity: roof,
        }),
    ],
  });
} // Duplex stationery, printed in the italic companion to the footer wordmark.
const folioDefaultNote = "Between us.";
const folioLetterFont =
  `@font-face{font-family:CounterformLetter;src:url("${letterFont}") format("woff2");font-weight:400;font-style:italic;font-display:swap}`;
function letterLines(copy) {
  const measure = (text) =>
    reliefLine(text)?.box.width ?? Array.from(text).length * 52;
  const words = copy.trim().split(/\s+/),
    subject = words.join(" ");
  if (words.length < 2 || measure(subject) < 548) return [subject];
  const midpoint = subject.length / 2;
  const before = subject.lastIndexOf(" ", Math.floor(midpoint)),
    after = subject.indexOf(" ", Math.ceil(midpoint));
  const split =
    before < 0
      ? after
      : after < 0 || midpoint - before <= after - midpoint
        ? before
        : after;
  return [subject.slice(0, split), subject.slice(split + 1)];
}
const FolioLetter = /*#__PURE__*/ React.memo(function FolioLetter({
  id,
  w,
  fullDepth,
  note,
  mark,
}) {
  const compact = w <= 650;
  const width = Math.min(400, Math.max(106, w * (compact ? 0.32 : 0.285)));
  const left = w - Math.max(9, w * (compact ? 0.03 : 0.054)) - width;
  const pose = folioSheetMatrix(
    left,
    fullDepth * (compact ? 0.34 : 0.365),
    width * (320 / 280),
    compact ? 3.2 : 4.7,
    0.81,
  );
  const lines = React.useMemo(() => letterLines(note), [note]);
  const longest = Math.max(
    ...lines.map(
      (line) => reliefLine(line)?.box.width ?? Array.from(line).length * 52,
    ),
  );
  const fontSize = Math.min(
    lines.length === 1 ? (compact ? 51 : 39) : 32,
    22100 / Math.max(1, longest),
  );
  const spacing = fontSize * 0.87;
  const baseline = lines.length === 1 ? 54 : 37;
  const senderSize = Math.min(
    compact ? 14 : 11.5,
    19700 /
      Math.max(1, (reliefLine(mark)?.box.width ?? mark.length * 55) * 1.22),
  );
  const paint = (type) => "url(#" + id + "-" + type + ")";
  const pocket =
    "M.5 58.5Q55 73 116.4 94.8Q138 103.6 161 94.3L277.6 55.9L279.5 166.3Q156.4 170.3 1.5 169.7Z";
  const flap =
    "M.7 61.1Q61.4 17.6 126.4 -26.4Q135.2 -32.8 143.8 -27L277.4 55.1L277.7 161.4L.9 167Z";
  return /*#__PURE__*/ _jsxs("g", {
    transform: pose,
    "data-folio-envelope": "",
    pointerEvents: "none",
    "aria-hidden": "true",
    children: [
      /*#__PURE__*/ _jsxs("defs", {
        children: [
          /*#__PURE__*/ _jsxs("linearGradient", {
            id: id + "-env",
            x1: ".12",
            y1: "0",
            x2: ".88",
            y2: "1",
            children: [
              /*#__PURE__*/ _jsx("stop", { stopColor: "#e6dfcf" }),
              /*#__PURE__*/ _jsx("stop", {
                offset: ".58",
                stopColor: "#d4cfbf",
              }),
              /*#__PURE__*/ _jsx("stop", { offset: "1", stopColor: "#e8e1d3" }),
            ],
          }),
          /*#__PURE__*/ _jsxs("linearGradient", {
            id: id + "-inner",
            x1: "0",
            y1: "0",
            x2: ".25",
            y2: "1",
            children: [
              /*#__PURE__*/ _jsx("stop", { stopColor: "#beb9ad" }),
              /*#__PURE__*/ _jsx("stop", {
                offset: ".54",
                stopColor: "#e0d9ca",
              }),
              /*#__PURE__*/ _jsx("stop", { offset: "1", stopColor: "#aaa799" }),
            ],
          }),
          /*#__PURE__*/ _jsxs("linearGradient", {
            id: id + "-note",
            x1: ".12",
            y1: ".1",
            x2: ".8",
            y2: ".9",
            children: [
              /*#__PURE__*/ _jsx("stop", { stopColor: "#fffaf0" }),
              /*#__PURE__*/ _jsx("stop", {
                offset: ".56",
                stopColor: "#f2ede1",
              }),
              /*#__PURE__*/ _jsx("stop", { offset: "1", stopColor: "#d3cbbb" }),
            ],
          }),
          /*#__PURE__*/ _jsxs("linearGradient", {
            id: id + "-gusset",
            x1: ".23",
            y1: ".06",
            x2: ".8",
            y2: ".97",
            children: [
              /*#__PURE__*/ _jsx("stop", { stopColor: "#f0eadc" }),
              /*#__PURE__*/ _jsx("stop", {
                offset: ".65",
                stopColor: "#e6decd",
              }),
              /*#__PURE__*/ _jsx("stop", { offset: "1", stopColor: "#ded7c8" }),
            ],
          }),
          /*#__PURE__*/ _jsx("filter", {
            id: id + "-envshade",
            x: "-12%",
            y: "-15%",
            width: "130%",
            height: "142%",
            children: /*#__PURE__*/ _jsx("feGaussianBlur", {
              stdDeviation: "2.1",
            }),
          }),
        ],
      }),
      /*#__PURE__*/ _jsx("path", {
        d: flap,
        transform: "translate(2.5 5.5)",
        fill: "#18213a",
        opacity: ".32",
        filter: paint("envshade"),
      }),
      /*#__PURE__*/ _jsx("path", {
        d: flap,
        fill: paint("inner"),
        stroke: "#9c988c",
        strokeWidth: "1",
      }),
      /*#__PURE__*/ _jsx("path", {
        d: "M3 60L128.6 -24Q135 -29.6 142.3 -24.7L274 55.8",
        stroke: "#f5efe3",
        strokeWidth: "1.2",
        fill: "none",
      }),
      /*#__PURE__*/ _jsx("path", {
        d: "M8.5 62L130.4 -18Q135.5 -22.2 141.2 -18.6L266.2 60",
        stroke: "#8d8d87",
        opacity: ".28",
        strokeWidth: ".9",
        fill: "none",
      }),
      /*#__PURE__*/ _jsxs("g", {
        transform: "rotate(-2.8 139 79)",
        children: [
          /*#__PURE__*/ _jsx("path", {
            d: "M15 -1L264.2 -.3L265.5 145.3L14.4 146.8Z",
            transform: "translate(.65 2)",
            fill: "#a5a194",
          }),
          /*#__PURE__*/ _jsx("path", {
            d: "M15 -1L264.2 -.3L265.5 145.3L14.4 146.8Z",
            fill: paint("note"),
            stroke: "#dfd8c9",
            strokeWidth: ".85",
          }),
          /*#__PURE__*/ _jsx("path", {
            d: "M16 .1L263 .7",
            fill: "none",
            stroke: "#fffdf8",
            strokeWidth: "1.2",
          }),
          /*#__PURE__*/ _jsx("text", {
            "data-folio-note": "",
            x: "32",
            y: baseline,
            fontFamily: "CounterformLetter,Georgia,serif",
            fontStyle: "italic",
            fontSize: fontSize,
            fill: "#343b50",
            letterSpacing: "-.48",
            children: lines.map((line, i) =>
              /*#__PURE__*/ _jsx(
                "tspan",
                { x: "32", dy: i ? spacing : 0, children: line },
                i,
              ),
            ),
          }),
          lines.length === 1 &&
            /*#__PURE__*/ _jsx("text", {
              x: "34",
              y: "18",
              fontFamily: "Inter,Helvetica Neue,Arial,sans-serif",
              fontSize: senderSize,
              letterSpacing: ".45",
              fill: "#626371",
              children: mark,
            }),
        ],
      }),
      /*#__PURE__*/ _jsx("path", {
        d: "M3 56.9Q59 70 117 93.3Q139 101.6 160 92.9L275.5 54.3",
        fill: "none",
        stroke: "#5f564a",
        strokeWidth: "3.7",
        opacity: ".22",
        filter: paint("envshade"),
      }),
      /*#__PURE__*/ _jsx("path", {
        d: pocket,
        transform: "translate(.2 -1.1)",
        fill: "#4b473e",
        opacity: ".23",
      }),
      /*#__PURE__*/ _jsx("path", {
        d: pocket,
        transform: "translate(.2 1.5)",
        fill: "#a6a18f",
      }),
      /*#__PURE__*/ _jsx("path", { d: pocket, fill: paint("env") }),
      /*#__PURE__*/ _jsx("path", {
        d: "M1.5 169.4L94.7 99.2Q103.8 92.7 111.2 95L132.2 102.3Q141.1 105.1 151.9 100.9L171.9 93.4Q178.6 91.1 187.2 97L279 166.2Q147.8 169.4 1.5 169.4Z",
        fill: paint("gusset"),
      }),
      /*#__PURE__*/ _jsx("path", {
        d: "M2.2 168.8L97 98.1M184.3 95.2L278.1 165.5",
        fill: "none",
        stroke: "#898678",
        opacity: ".52",
        strokeWidth: "1.1",
      }),
      /*#__PURE__*/ _jsx("path", {
        d: "M3.4 169L97.5 99.1M184.3 96.5L276.3 165",
        fill: "none",
        stroke: "#fff8e9",
        opacity: ".81",
        strokeWidth: ".73",
      }),
      /*#__PURE__*/ _jsx("path", {
        d: "M.9 58.9Q55.2 73.4 116.2 95.3Q138.1 103.8 161.2 94.7L277 56.4",
        fill: "none",
        stroke: "#fff9ec",
        opacity: ".93",
        strokeWidth: "1.32",
      }),
      /*#__PURE__*/ _jsx("path", {
        d: pocket,
        fill: paint("fiber"),
        opacity: ".085",
        style: { mixBlendMode: "multiply" },
      }),
    ],
  });
}); // The stair print is a duotone detail from the studio's existing press proof.
const folioEtchingImage =
  etching;
function folioMouthPath(w, depth) {
  const inset = Math.min(w * 0.062, 72),
    bevel = Math.min(depth * 0.52, Math.max(10, Math.min(w * 0.026, 34)));
  return (
    "M0 " +
    bevel +
    "L" +
    inset +
    " 0H" +
    (w - inset) +
    "L" +
    w +
    " " +
    bevel +
    "V" +
    depth +
    "H0Z"
  );
}
function folioTravel(w) {
  return w < 651
    ? Math.min(160, Math.max(116, w * 0.36))
    : Math.min(275, Math.max(170, w * 0.22));
} // The prints and folded dart share the same rigid carrier. The lip is nearer the
// viewer, so an equal physical drawer stroke projects a little farther there.
function folioCarrierY(depth, fullDepth) {
  return fullDepth * 0.052 + (depth - fullDepth) * 0.82;
}
function folioPlaneSeat(w, depth, _open, fullDepth = folioTravel(w)) {
  const phone = w < 651;
  const length = phone
    ? Math.max(84, Math.min(150, w * 0.286))
    : Math.max(136, Math.min(216, w * 0.169));
  return {
    x: w * (phone ? 0.305 : 0.439),
    y: fullDepth * 0.735 + folioCarrierY(depth, fullDepth),
    length,
    angle: phone ? 161 : 159,
  };
} // Positions are resolved in millimetres on each individual sheet, then projected
// onto the shelf. Edges remain full size while the front uncovers them.
const folioSheetEdge =
  "M2 1.8Q81 -.8 161 1.1T317 1.4L319.5 213Q261 215 200 214.8T78 215.8Q37 216.4 0 213.8L.5 111Z";
function folioSheetMatrix(x, y, width, degrees, tilt = 0.69) {
  const a = (degrees * Math.PI) / 180,
    s = width / 320;
  return (
    "matrix(" +
    [
      s * Math.cos(a),
      s * Math.sin(a) * tilt,
      s * (-Math.sin(a) + 0.025),
      s * Math.cos(a) * tilt,
      x,
      y,
    ].join(" ") +
    ")"
  );
}
const FolioPapers = /*#__PURE__*/ React.memo(function FolioPapers({
  id,
  w,
  fullDepth,
  artwork,
}) {
  const paper = (suffix) => "url(#" + id + "-" + suffix + ")";
  const ink = paper("ink"),
    ivory = paper("ivory"),
    shell = paper("shell");
  const coordinate = (at, h, width, angle, tilt) =>
    folioSheetMatrix(at * w, fullDepth * h, width, angle, tilt);
  const etchW = Math.min(465, Math.max(150, w * 0.323));
  const portfolioW = Math.min(535, Math.max(154, w * 0.411));
  const sheet = (transform, tone, children) =>
    /*#__PURE__*/ _jsxs("g", {
      transform: transform,
      children: [
        /*#__PURE__*/ _jsx("path", {
          d: folioSheetEdge,
          fill: "#11182b",
          opacity: ".30",
          transform: "translate(1.5 6)",
          filter: paper("short-shadow"),
        }),
        /*#__PURE__*/ _jsx("path", {
          d: folioSheetEdge,
          fill: "#928b7c",
          transform: "translate(.2 2.45)",
        }),
        /*#__PURE__*/ _jsx("path", {
          d: folioSheetEdge,
          fill: "#f5eedb",
          transform: "translate(0 1)",
        }),
        /*#__PURE__*/ _jsx("path", { d: folioSheetEdge, fill: tone }),
        children,
        /*#__PURE__*/ _jsx("path", {
          d: folioSheetEdge,
          fill: paper("fiber"),
          opacity: ".075",
          style: { mixBlendMode: "multiply" },
        }),
        /*#__PURE__*/ _jsx("path", {
          d: "M1 214Q55 217 103 215.4T213 215Q273 215.8 319 213",
          fill: "none",
          stroke: "#fff8e9",
          strokeWidth: ".8",
          opacity: ".86",
        }),
      ],
    });
  return /*#__PURE__*/ _jsxs("g", {
    "aria-hidden": "true",
    pointerEvents: "none",
    children: [
      sheet(coordinate(0.1, 0.38, etchW * 1.14, -4), shell),
      sheet(coordinate(0.12, 0.458, etchW * 0.96, -12.5), ivory),
      sheet(
        coordinate(0.097, 0.491, etchW, -7.5),
        ivory,
        /*#__PURE__*/ _jsxs("g", {
          children: [
            /*#__PURE__*/ _jsx("rect", {
              x: "13.8",
              y: "12",
              width: "292",
              height: "170",
              fill: "#f7f0dc",
              stroke: "#bbb29a",
              strokeWidth: ".68",
            }),
            /*#__PURE__*/ _jsx("image", {
              href: folioEtchingImage,
              x: "15.3",
              y: "13.6",
              width: "289",
              height: "166.9",
              preserveAspectRatio: "xMidYMid slice",
            }),
            /*#__PURE__*/ _jsx("path", {
              d: "M23 197h29m3 0h5",
              stroke: "#918c7c",
              strokeWidth: ".8",
              opacity: ".69",
            }),
          ],
        }),
      ),
      sheet(
        coordinate(0.363, 0.511, portfolioW, -3.5, 0.61),
        ink,
        /*#__PURE__*/ _jsx("g", {
          children: artwork
            ? /*#__PURE__*/ _jsx("image", {
                href: artwork,
                x: "6",
                y: "5",
                width: "308",
                height: "205",
                clipPath: paper("print-trim"),
                preserveAspectRatio: "xMidYMid slice",
              })
            : /*#__PURE__*/ _jsxs(_Fragment, {
                children: [
                  /*#__PURE__*/ _jsx("path", {
                    d: "M8 2v211",
                    stroke: "#162144",
                    strokeWidth: "1.7",
                  }),
                  /*#__PURE__*/ _jsx("path", {
                    d: "M9.5 2v210",
                    stroke: "#adb9ef",
                    opacity: ".35",
                    strokeWidth: "1",
                  }),
                  /*#__PURE__*/ _jsx("path", {
                    d: "M23 13l41 35m232-39-38 35",
                    stroke: "#909fcf",
                    strokeWidth: ".8",
                    opacity: ".36",
                    fill: "none",
                  }),
                  /*#__PURE__*/ _jsx("path", {
                    d: "M23 14l41 35m232-39-38 35",
                    stroke: "#141f41",
                    strokeWidth: ".55",
                    opacity: ".55",
                    fill: "none",
                  }),
                  /*#__PURE__*/ _jsx("path", {
                    d: "M20 196Q124 191 187 193t119-3",
                    fill: "none",
                    stroke: "#9ca8e1",
                    opacity: ".29",
                    strokeWidth: ".75",
                  }),
                  /*#__PURE__*/ _jsx("path", {
                    d: "M310 7L317 2v16Z",
                    fill: "#dce1f6",
                    opacity: ".16",
                  }),
                ],
              }),
        }),
      ),
    ],
  });
});
function FolioInterior({
  id,
  w,
  depth,
  open,
  artwork,
  note,
  releaser,
  mark = "Counterform",
  fullDepth = folioTravel(w),
  parallax = 0,
}) {
  if (depth < 0.05) return null;
  const prefix = id + "-wf",
    ref = (suffix) => "url(#" + prefix + "-" + suffix + ")";
  const cobalt = (n, color) =>
    "color-mix(in srgb,var(--sf-enamel,#354bc2) " + n + "%," + color + ")";
  const farInset = Math.min(72, w * 0.062),
    rearLeft = farInset + w * 0.018,
    rearRight = w - rearLeft;
  const backFloor = Math.max(
    -8,
    fullDepth * 0.216 + (depth - fullDepth) * 0.76,
  );
  const floorFront = depth + Math.max(12, fullDepth * 0.09);
  const sideTop = Math.min(depth * 0.52, Math.max(10, Math.min(w * 0.026, 34)));
  const aperture = folioMouthPath(w, depth);
  return /*#__PURE__*/ _jsxs("g", {
    "aria-hidden": "true",
    pointerEvents: "none",
    children: [
      /*#__PURE__*/ _jsxs("defs", {
        children: [
          /*#__PURE__*/ _jsx("clipPath", {
            id: prefix + "-aperture",
            children: /*#__PURE__*/ _jsx("path", { d: aperture }),
          }),
          /*#__PURE__*/ _jsx("clipPath", {
            id: prefix + "-print-trim",
            children: /*#__PURE__*/ _jsx("rect", {
              x: "4",
              y: "2.7",
              width: "311",
              height: "207",
            }),
          }),
          /*#__PURE__*/ _jsx("pattern", {
            id: prefix + "-fiber",
            width: "79",
            height: "79",
            patternUnits: "userSpaceOnUse",
            children: /*#__PURE__*/ _jsx("image", {
              href: cutStockGrain,
              width: "79",
              height: "79",
            }),
          }),
          /*#__PURE__*/ _jsxs("linearGradient", {
            id: prefix + "-rear",
            x1: ".02",
            y1: "0",
            x2: ".12",
            y2: "1",
            children: [
              /*#__PURE__*/ _jsx("stop", { stopColor: cobalt(38, "#171a29") }),
              /*#__PURE__*/ _jsx("stop", {
                offset: ".24",
                stopColor: cobalt(57, "#303443"),
              }),
              /*#__PURE__*/ _jsx("stop", {
                offset: ".73",
                stopColor: cobalt(61, "#4e536f"),
              }),
              /*#__PURE__*/ _jsx("stop", {
                offset: "1",
                stopColor: cobalt(45, "#363d55"),
              }),
            ],
          }),
          /*#__PURE__*/ _jsxs("linearGradient", {
            id: prefix + "-floor",
            x1: ".08",
            y1: "0",
            x2: ".75",
            y2: "1",
            children: [
              /*#__PURE__*/ _jsx("stop", { stopColor: cobalt(50, "#343b59") }),
              /*#__PURE__*/ _jsx("stop", {
                offset: ".37",
                stopColor: cobalt(69, "#6a7196"),
              }),
              /*#__PURE__*/ _jsx("stop", {
                offset: "1",
                stopColor: cobalt(63, "#7c86ae"),
              }),
            ],
          }),
          /*#__PURE__*/ _jsxs("linearGradient", {
            id: prefix + "-west",
            x1: "0",
            y1: ".55",
            x2: "1",
            y2: ".4",
            children: [
              /*#__PURE__*/ _jsx("stop", { stopColor: cobalt(49, "#1b1e32") }),
              /*#__PURE__*/ _jsx("stop", {
                offset: ".54",
                stopColor: cobalt(66, "#33394e"),
              }),
              /*#__PURE__*/ _jsx("stop", {
                offset: "1",
                stopColor: cobalt(33, "#303349"),
              }),
            ],
          }),
          /*#__PURE__*/ _jsxs("linearGradient", {
            id: prefix + "-east",
            x1: ".02",
            y1: ".4",
            x2: ".98",
            y2: ".7",
            children: [
              /*#__PURE__*/ _jsx("stop", { stopColor: cobalt(41, "#252a40") }),
              /*#__PURE__*/ _jsx("stop", {
                offset: ".36",
                stopColor: cobalt(67, "#414a65"),
              }),
              /*#__PURE__*/ _jsx("stop", {
                offset: "1",
                stopColor: cobalt(62, "#7c85a2"),
              }),
            ],
          }),
          /*#__PURE__*/ _jsxs("linearGradient", {
            id: prefix + "-ivory",
            x1: ".08",
            y1: "0",
            x2: ".88",
            y2: ".85",
            children: [
              /*#__PURE__*/ _jsx("stop", { stopColor: "#e6e0cd" }),
              /*#__PURE__*/ _jsx("stop", {
                offset: ".46",
                stopColor: "#f0ebdc",
              }),
              /*#__PURE__*/ _jsx("stop", { offset: "1", stopColor: "#e6dfcc" }),
            ],
          }),
          /*#__PURE__*/ _jsxs("linearGradient", {
            id: prefix + "-shell",
            x1: "0",
            y1: ".1",
            x2: "1",
            y2: ".8",
            children: [
              /*#__PURE__*/ _jsx("stop", { stopColor: "#c9c4b1" }),
              /*#__PURE__*/ _jsx("stop", {
                offset: ".5",
                stopColor: "#dcd7c6",
              }),
              /*#__PURE__*/ _jsx("stop", { offset: "1", stopColor: "#c4beac" }),
            ],
          }),
          /*#__PURE__*/ _jsxs("linearGradient", {
            id: prefix + "-ink",
            x1: ".1",
            y1: ".15",
            x2: ".81",
            y2: ".9",
            children: [
              /*#__PURE__*/ _jsx("stop", { stopColor: cobalt(44, "#202841") }),
              /*#__PURE__*/ _jsx("stop", {
                offset: ".70",
                stopColor: cobalt(62, "#303b5e"),
              }),
              /*#__PURE__*/ _jsx("stop", {
                offset: "1",
                stopColor: cobalt(48, "#515971"),
              }),
            ],
          }),
          /*#__PURE__*/ _jsxs("linearGradient", {
            id: prefix + "-falloff",
            x1: ".02",
            y1: "0",
            x2: ".11",
            y2: "1",
            children: [
              /*#__PURE__*/ _jsx("stop", {
                stopColor: "#090d16",
                stopOpacity: ".60",
              }),
              /*#__PURE__*/ _jsx("stop", {
                offset: ".34",
                stopColor: "#121424",
                stopOpacity: ".29",
              }),
              /*#__PURE__*/ _jsx("stop", {
                offset: ".75",
                stopColor: "#11203b",
                stopOpacity: ".04",
              }),
              /*#__PURE__*/ _jsx("stop", { offset: "1", stopOpacity: "0" }),
            ],
          }),
          /*#__PURE__*/ _jsxs("radialGradient", {
            id: prefix + "-rake",
            cx: (0.62 + parallax * 0.065).toFixed(3),
            cy: ".73",
            r: ".70",
            children: [
              /*#__PURE__*/ _jsx("stop", {
                stopColor: "#f0dfc2",
                stopOpacity: ".18",
              }),
              /*#__PURE__*/ _jsx("stop", {
                offset: ".53",
                stopColor: "#f0dfc2",
                stopOpacity: ".055",
              }),
              /*#__PURE__*/ _jsx("stop", {
                offset: "1",
                stopColor: "#e9e0d5",
                stopOpacity: "0",
              }),
            ],
          }),
          /*#__PURE__*/ _jsx("filter", {
            id: prefix + "-short-shadow",
            x: "-15%",
            y: "-24%",
            width: "134%",
            height: "149%",
            children: /*#__PURE__*/ _jsx("feGaussianBlur", {
              stdDeviation: "2.55",
            }),
          }),
        ],
      }),
      /*#__PURE__*/ _jsxs("g", {
        clipPath: ref("aperture"),
        children: [
          /*#__PURE__*/ _jsx("path", { d: aperture, fill: ref("rear") }),
          /*#__PURE__*/ _jsx("path", {
            d:
              "M" +
              rearLeft +
              " " +
              backFloor +
              "H" +
              rearRight +
              "L" +
              w * 1.01 +
              " " +
              floorFront +
              "H" +
              -w * 0.015 +
              "Z",
            fill: ref("floor"),
          }),
          /*#__PURE__*/ _jsx("path", {
            d:
              "M0 " +
              sideTop +
              "L" +
              farInset +
              " 0L" +
              rearLeft +
              " " +
              backFloor +
              "L" +
              -w * 0.015 +
              " " +
              floorFront +
              "Z",
            fill: ref("west"),
          }),
          /*#__PURE__*/ _jsx("path", {
            d:
              "M" +
              w +
              " " +
              sideTop +
              "L" +
              (w - farInset) +
              " 0L" +
              rearRight +
              " " +
              backFloor +
              "L" +
              w * 1.01 +
              " " +
              floorFront +
              "Z",
            fill: ref("east"),
          }),
          /*#__PURE__*/ _jsx("path", {
            d:
              "M" +
              farInset +
              " 0L" +
              rearLeft +
              " " +
              backFloor +
              "H" +
              rearRight +
              "L" +
              (w - farInset) +
              " 0",
            fill: "none",
            stroke: "#141c38",
            strokeOpacity: ".52",
            strokeWidth: "1.3",
          }),
          /*#__PURE__*/ _jsx("path", {
            d: "M" + rearLeft + " " + (backFloor + 1.7) + "H" + rearRight,
            fill: "none",
            stroke: "#bac2e8",
            strokeOpacity: ".17",
            strokeWidth: ".9",
          }),
          /*#__PURE__*/ _jsx("path", {
            d: aperture,
            fill: ref("fiber"),
            opacity: ".106",
            style: { mixBlendMode: "soft-light" },
          }),
          /*#__PURE__*/ _jsx("g", {
            transform:
              "translate(0 " + folioCarrierY(depth, fullDepth).toFixed(2) + ")",
            children: /*#__PURE__*/ _jsx(FolioPapers, {
              id: prefix,
              w: w,
              fullDepth: fullDepth,
              artwork: artwork,
            }),
          }),
          releaser,
          note &&
            /*#__PURE__*/ _jsx("g", {
              transform:
                "translate(0 " +
                folioCarrierY(depth, fullDepth).toFixed(2) +
                ")",
              children: /*#__PURE__*/ _jsx(FolioLetter, {
                id: prefix,
                w: w,
                fullDepth: fullDepth,
                note: note,
                mark: mark,
              }),
            }),
          /*#__PURE__*/ _jsx("rect", {
            width: w,
            height: fullDepth * (0.45 + 0.19 * (1 - open)),
            fill: ref("falloff"),
            opacity: 0.86 + 0.14 * (1 - open),
          }),
          /*#__PURE__*/ _jsx("rect", {
            width: w,
            height: fullDepth,
            fill: ref("rake"),
          }),
          /*#__PURE__*/ _jsx("path", {
            d:
              "M0 " +
              (sideTop + 0.5) +
              "L" +
              farInset +
              " .6H" +
              (w - farInset) +
              "L" +
              w +
              " " +
              (sideTop + 0.4),
            fill: "none",
            stroke: "#131829",
            strokeOpacity: ".52",
            strokeWidth: "1.8",
          }),
        ],
      }),
    ],
  });
}
function folioGripPath(w, height, _open) {
  const c = w / 2,
    half = Math.min(w * 0.31, Math.max(89, w * 0.079));
  const seam = Math.min(10, height * 0.2),
    bottom = Math.max(44, height);
  return `M0 0H${w}V${seam}H${c + half + 14}Q${c + half} ${seam} ${c + half} ${seam + 10}V${bottom}H${c - half}V${seam + 10}Q${c - half} ${seam} ${c - half - 14} ${seam}H0Z`;
}
const stillFolioBend = { lowerX: 0, lowerY: 0, upperX: 0, upperY: 0 };
const folioCordRestHeight = 0.615;
function folioCordShape(w, h, dx, dy, bendOffsets = stillFolioBend) {
  const span = Math.min(35, Math.max(23, w * 0.031));
  const weight = Math.min(5.75, Math.max(4.65, w * 0.0051)),
    eye = h * 0.186;
  const x = Math.max(-span * 0.74, Math.min(span * 0.74, dx)) + span * 0.064;
  const y = h * folioCordRestHeight + 2.8 + Math.max(-4.8, dy);
  const tight = Math.min(
    1,
    Math.max(0, dy / (h * 0.25) + Math.abs(dx) / (span * 2.8)),
  );
  const bend = 1 - tight * 0.75,
    tangent = (y - eye) * (0.56 - 0.38 * tight);
  const sag = 0.55 - 0.31 * tight;
  const contactRadius = weight * (0.65 + 0.32 * tight);
  const point = (x, y) => ({ x, y });
  const left = point(-span, eye),
    right = point(span, eye + 0.18),
    low = point(x, y);
  const leftArc = [
    left,
    point(left.x + (x - left.x) * (0.09 + 0.27 * tight), left.y + tangent),
    point(x - Math.max(contactRadius, (x - left.x) * sag), y - 0.34 * bend),
    low,
  ];
  const rightArc = [
    low,
    point(x + Math.max(contactRadius, (right.x - x) * sag), y + 0.34 * bend),
    point(
      right.x - (right.x - x) * (0.12 + 0.24 * tight),
      right.y + tangent * 0.94,
    ),
    right,
  ]; // Split each leg at its shoulder. The moving knots register to the same
  // eyelets and held tip; equal handles across each split keep the tangent smooth.
  function leg(arc, side) {
    const [a, b, c, d] = arc;
    const half = (p, q) => point((p.x + q.x) * 0.5, (p.y + q.y) * 0.5);
    const ab = half(a, b),
      bc = half(b, c),
      cd = half(c, d),
      near = half(ab, bc),
      far = half(bc, cd);
    const center = half(near, far); // Vertical take-up first straightens the leg near the hand, leaving a
    // little fullness near the eyes. The opposite leg mirrors this fullness.
    const local = (vx, vy) => point((vx - side * vy * 0.32) * 0.73, vy * 0.61);
    const upper = local(bendOffsets.upperX, bendOffsets.upperY);
    const lower = local(bendOffsets.lowerX, bendOffsets.lowerY); // Quarter of the difference between the neighbouring control offsets
    // matches curvature and tangent on both sides of this splice.
    const mid = half(upper, lower),
      sway = point(-upper.x * 0.165, -upper.y * 0.165);
    const add = (p, v, amount = 1) =>
      point(p.x + v.x * amount, p.y + v.y * amount);
    const shoulder = add(center, mid);
    const first = [
      a,
      add(ab, upper, 0.66),
      add(add(near, mid), sway, -1),
      shoulder,
    ];
    const second = [shoulder, add(add(far, mid), sway), cd, d];
    return [first, second];
  }
  const reverse = (a) => [a[3], a[2], a[1], a[0]];
  const leftLeg = leg(leftArc, -1),
    rightLeg = leg(reverse(rightArc), 1);
  const arcs = [...leftLeg, reverse(rightLeg[1]), reverse(rightLeg[0])];
  const fmt = (v) => Math.round(v * 100) / 100;
  const xy = (p) => fmt(p.x) + " " + fmt(p.y);
  const path = (parts) =>
    "M" +
    xy(parts[0][0]) +
    parts.map((a) => "C" + xy(a[1]) + " " + xy(a[2]) + " " + xy(a[3])).join(""); // The contact shadow stays pinned at the holes. Its offset increases
  // toward the middle of the cord, where more daylight fits beneath it.
  const lift = 2.5 + Math.max(0, dy) * 0.34,
    drift = 1.1 + lift * 0.31;
  const shade = (p) => {
    const depth = Math.max(0, (p.y - eye) / (y - eye));
    return point(p.x + depth * drift, p.y + 0.25 + depth * lift);
  };
  const shadeArc = (arc) => [
    shade(arc[0]),
    shade(arc[1]),
    shade(arc[2]),
    shade(arc[3]),
  ]; // Register the woven rows to material length, from eyelet to eyelet.
  // Pulling changes their spacing continuously; no row appears or vanishes.
  function sample(arc, t) {
    const [a, b, c, d] = arc,
      u = 1 - t;
    return point(
      u * u * u * a.x +
        3 * u * u * t * b.x +
        3 * u * t * t * c.x +
        t * t * t * d.x,
      u * u * u * a.y +
        3 * u * u * t * b.y +
        3 * u * t * t * c.y +
        t * t * t * d.y,
    );
  }
  const steps = 9,
    segments = steps * arcs.length,
    distances = [0];
  let previous = left;
  for (const arc of arcs) {
    for (let i = 1; i <= steps; i++) {
      const next = sample(arc, i / steps);
      distances.push(
        distances[distances.length - 1] +
          Math.hypot(next.x - previous.x, next.y - previous.y),
      );
      previous = next;
    }
  }
  const rows = Math.round(
    (2 * Math.hypot(span, h * folioCordRestHeight + 2.8 - eye) + 5) /
      (weight * 0.64),
  );
  const pitch = distances[segments] / rows;
  let index = 0,
    weave = "",
    filament = "";
  for (let i = 0; i < rows; i++) {
    const distance = (i + 0.5) * pitch;
    while (index + 1 < segments && distances[index + 1] < distance) index++;
    const fraction =
      (distance - distances[index]) / (distances[index + 1] - distances[index]);
    const arc = arcs[Math.floor(index / steps)],
      t = ((index % steps) + fraction) / steps,
      u = 1 - t;
    const pos = sample(arc, t),
      [a, b, c, d] = arc;
    const vx =
      u * u * (b.x - a.x) + 2 * u * t * (c.x - b.x) + t * t * (d.x - c.x);
    const vy =
      u * u * (b.y - a.y) + 2 * u * t * (c.y - b.y) + t * t * (d.y - c.y);
    const speed = Math.max(0.001, Math.hypot(vx, vy)),
      tx = vx / speed,
      ty = vy / speed;
    const twist = (along, across) =>
      xy(
        point(
          pos.x + weight * (tx * along - ty * across),
          pos.y + weight * (ty * along + tx * across),
        ),
      );
    weave +=
      "M" +
      twist(-0.23, -0.38) +
      "Q" +
      twist(-0.06, -0.2) +
      " " +
      twist(0.13, 0.025) +
      "T" +
      twist(-0.04, 0.4);
    filament +=
      "M" +
      twist(-0.15, -0.36) +
      "Q" +
      twist(0.07, -0.21) +
      " " +
      twist(0.2, -0.005);
  }
  return {
    d: path(arcs),
    shade: path(arcs.map(shadeArc)),
    weave,
    filament,
    span,
    weight,
    eye,
  };
}
const FolioEdge = /*#__PURE__*/ React.memo(function FolioEdge({
  id,
  w,
  height: h,
  visibleHeight,
  open,
  cordX = 0,
  cordY = 0,
  bend = stillFolioBend,
}) {
  const c = w / 2,
    t = Math.min(1, Math.max(0, open));
  const cord = React.useMemo(
    () => folioCordShape(w, h, cordX, cordY, bend),
    [w, h, cordX, cordY, bend],
  );
  const { span, eye, weight } = cord;
  const url = (s) => "url(#" + id + "-" + s + ")";
  const ink = "var(--sf-enamel,#354bc2)";
  const edge = 0.9 + 1.9 * t;
  return /*#__PURE__*/ _jsxs("g", {
    "aria-hidden": "true",
    pointerEvents: "none",
    "data-folio-edge": "",
    children: [
      /*#__PURE__*/ _jsxs("defs", {
        children: [
          /*#__PURE__*/ _jsxs("linearGradient", {
            id: id + "-paper-edge",
            x1: "0",
            x2: "0",
            y1: "0",
            y2: "1",
            children: [
              /*#__PURE__*/ _jsx("stop", {
                stopColor:
                  "color-mix(in srgb,var(--sf-bg,#eae7df) 63%,#554e46)",
              }),
              /*#__PURE__*/ _jsx("stop", {
                offset: ".5",
                stopColor:
                  "color-mix(in srgb,var(--sf-bg,#eae7df) 84%,#847766)",
              }),
              /*#__PURE__*/ _jsx("stop", {
                offset: "1",
                stopColor: "color-mix(in srgb,var(--sf-bg,#eae7df) 76%,white)",
              }),
            ],
          }),
          /*#__PURE__*/ _jsx("filter", {
            id: id + "-cord-shadow",
            filterUnits: "userSpaceOnUse",
            x: "-55",
            y: "-4",
            width: "110",
            height: h + 16 + Math.max(0, cordY) * 1.5,
            children: /*#__PURE__*/ _jsx("feGaussianBlur", {
              stdDeviation: "1.55",
            }),
          }),
          /*#__PURE__*/ _jsxs("linearGradient", {
            id: id + "-eyelet",
            x1: "0",
            x2: ".65",
            y1: ".1",
            y2: "1",
            children: [
              /*#__PURE__*/ _jsx("stop", { stopColor: "#554f46" }),
              /*#__PURE__*/ _jsx("stop", {
                offset: ".32",
                stopColor: "#959087",
              }),
              /*#__PURE__*/ _jsx("stop", {
                offset: ".57",
                stopColor: "#6e6b64",
              }),
              /*#__PURE__*/ _jsx("stop", {
                offset: ".88",
                stopColor: "#c4c0b4",
              }),
              /*#__PURE__*/ _jsx("stop", { offset: "1", stopColor: "#f3efe3" }),
            ],
          }),
          /*#__PURE__*/ _jsxs("linearGradient", {
            id: id + "-braid",
            x1: ".03",
            x2: ".95",
            y1: "0",
            y2: ".72",
            children: [
              /*#__PURE__*/ _jsx("stop", {
                stopColor: `color-mix(in srgb,${ink} 56%,#141a32)`,
              }),
              /*#__PURE__*/ _jsx("stop", { offset: ".21", stopColor: ink }),
              /*#__PURE__*/ _jsx("stop", {
                offset: ".51",
                stopColor: `color-mix(in srgb,${ink} 87%,#d9e5ff)`,
              }),
              /*#__PURE__*/ _jsx("stop", { offset: ".82", stopColor: ink }),
              /*#__PURE__*/ _jsx("stop", {
                offset: "1",
                stopColor: `color-mix(in srgb,${ink} 58%,#1e2540)`,
              }),
            ],
          }),
        ],
      }),
      /*#__PURE__*/ _jsx("path", {
        fill: "var(--sf-bg,#eae7df)",
        d: `M0 0H${w}V${visibleHeight}H0Z`,
      }),
      /*#__PURE__*/ _jsx("path", {
        fill: url("paper-edge"),
        d: `M0 0H${w}V${edge + 0.7}H0Z`,
      }),
      /*#__PURE__*/ _jsx("path", {
        d: `M0 ${edge + 1.05}H${w}`,
        fill: "none",
        stroke: "#817668",
        strokeOpacity: 0.17 + 0.14 * t,
        strokeWidth: ".65",
      }),
      /*#__PURE__*/ _jsxs("g", {
        transform: `translate(${c} 0)`,
        children: [
          /*#__PURE__*/ _jsxs("g", {
            fill: "none",
            stroke: "#34313a",
            strokeLinejoin: "round",
            strokeLinecap: "round",
            filter: url("cord-shadow"),
            children: [
              /*#__PURE__*/ _jsx("path", {
                d: cord.shade,
                strokeOpacity: ".12",
                strokeWidth: weight + 2.8,
              }),
              /*#__PURE__*/ _jsx("path", {
                d: cord.shade,
                strokeOpacity: ".19",
                strokeWidth: weight + 0.4,
              }),
            ],
          }),
          [-span, span].map((x, i) =>
            /*#__PURE__*/ _jsxs(
              "g",
              {
                transform: `translate(${x} ${eye + i * 0.18})`,
                children: [
                  /*#__PURE__*/ _jsx("ellipse", {
                    cy: ".66",
                    rx: weight * 1.09,
                    ry: weight * 0.78,
                    fill: "#fff8e8",
                    opacity: ".76",
                  }),
                  /*#__PURE__*/ _jsx("ellipse", {
                    rx: weight * 1.07,
                    ry: weight * 0.78,
                    fill: url("eyelet"),
                  }),
                  /*#__PURE__*/ _jsx("ellipse", {
                    cy: "-.12",
                    rx: weight * 0.73,
                    ry: weight * 0.465,
                    fill: "#34332f",
                  }),
                  /*#__PURE__*/ _jsx("ellipse", {
                    cy: ".22",
                    rx: weight * 0.6,
                    ry: weight * 0.37,
                    fill: "#202127",
                  }),
                ],
              },
              i,
            ),
          ),
          /*#__PURE__*/ _jsxs("g", {
            fill: "none",
            strokeLinejoin: "round",
            strokeLinecap: "round",
            children: [
              /*#__PURE__*/ _jsx("path", {
                d: cord.d,
                "data-folio-cord": "",
                stroke: `color-mix(in srgb,${ink} 39%,#11182a)`,
                strokeWidth: weight,
              }),
              /*#__PURE__*/ _jsx("path", {
                d: cord.d,
                transform: "translate(-.22 -.34)",
                stroke: url("braid"),
                strokeWidth: weight * 0.83,
              }),
              /*#__PURE__*/ _jsx("path", {
                d: cord.d,
                transform: "translate(-.61 -.73)",
                stroke: "#d5e3ff",
                strokeOpacity: ".16",
                strokeWidth: weight * 0.31,
              }),
              /*#__PURE__*/ _jsx("path", {
                d: cord.weave,
                stroke: "#111b33",
                strokeOpacity: ".39",
                strokeWidth: weight * 0.12,
              }),
              /*#__PURE__*/ _jsx("path", {
                d: cord.filament,
                stroke: "#e0e9ff",
                strokeOpacity: ".46",
                strokeWidth: weight * 0.11,
              }),
            ],
          }),
          [-span, span].map((x, i) =>
            /*#__PURE__*/ _jsx(
              "path",
              {
                d: `M${x - weight * 0.69} ${eye + i * 0.18 - 0.07}q${weight * 0.07} ${-weight * 0.48} ${weight * 0.69} ${-weight * 0.48}t${weight * 0.69} ${weight * 0.48}`,
                fill: "none",
                stroke: "#413d38",
                strokeOpacity: ".7",
                strokeWidth: ".75",
              },
              i,
            ),
          ),
        ],
      }),
    ],
  });
});
function mailLocalBox(node, origin) {
  let x = 0,
    y = 0,
    part = node;
  while (part && part !== origin && origin.contains(part)) {
    x += part.offsetLeft;
    y += part.offsetTop;
    part = part.offsetParent;
  }
  return { x, y, w: node.offsetWidth, h: node.offsetHeight };
}
function mailLimit(n) {
  return Math.min(1, Math.max(0, n));
} // The cord pays out through the two eyelets while the cover retracts above it.
function folioCordSpring(value, speed, target, dt, rate, damping) {
  const offset = value - target;
  const oscillation = rate * Math.sqrt(1 - damping * damping);
  const decay = Math.exp(-rate * damping * dt);
  const a = Math.cos(oscillation * dt),
    b = Math.sin(oscillation * dt) / oscillation;
  const position =
    target + decay * (a * offset + b * (speed + rate * damping * offset));
  const velocity =
    decay * (speed * (a - rate * damping * b) - rate * rate * b * offset);
  return Math.abs(position - target) < 0.025 && Math.abs(velocity) < 0.7
    ? [target, 0]
    : [position, velocity];
}
function folioCordSection() {
  return { x: 0, y: 0, vx: 0, vy: 0 };
}
function followFolioCord(section, x, y, dt, rate, damping) {
  const [nextX, vx] = folioCordSpring(
    section.x,
    section.vx,
    x,
    dt,
    rate,
    damping,
  );
  const [nextY, vy] = folioCordSpring(
    section.y,
    section.vy,
    y,
    dt,
    rate,
    damping,
  );
  section.x = nextX;
  section.y = nextY;
  section.vx = vx;
  section.vy = vy;
}
function folioLayout(
  w,
  face,
  stageHeight,
  narrow = w <= 650,
  tapFront = w <= 809,
) {
  const edge = Math.min(57, Math.max(44, w * 0.046));
  const top = Math.min(46, Math.max(18, w * 0.031));
  const full =
    stageHeight !== undefined
      ? Math.max(1, stageHeight - edge - top)
      : narrow
        ? Math.min(160, Math.max(116, w * 0.36))
        : Math.min(275, Math.max(170, w * 0.22));
  const body = face?.offsetHeight || 410;
  const maxLength = folioPlaneSeat(w, full, 1, full).length * 0.91;
  let target = {
    x: Math.max(maxLength, w * 0.21),
    y: -edge * 0.62,
    length: maxLength,
    angle: 90,
  };
  const action = face?.querySelector(".sf-action");
  if (face && action) {
    const button = mailLocalBox(action, face);
    const obstacles = Array.from(
      face.querySelectorAll(
        ".sf-action,.sf-brand-link,.sf-navcol,.sf-place,.sf-wordbar",
      ),
    ).map((n) => mailLocalBox(n, face));
    const gap = narrow ? 10 : 14;
    choose: for (const scale of [1, 0.86, 0.72, 0.58, 0.45, 0.34]) {
      for (const candidate of [
        {
          x: button.x + button.w + gap,
          y: button.y + button.h * 0.5,
          angle: 180,
        },
        {
          x: button.x + button.w * 0.58,
          y: button.y + button.h + gap,
          angle: -90,
        },
        { x: button.x - gap, y: button.y + button.h * 0.5, angle: 0 },
      ]) {
        const anchor = { ...candidate, length: maxLength * scale },
          b = dispatchLandingBounds(anchor);
        if (b.x < 3 || b.x + b.w > w - 3 || b.y < 0 || b.y + b.h > body)
          continue;
        if (
          obstacles.some(
            (r) =>
              b.x < r.x + r.w + 2 &&
              b.x + b.w > r.x - 2 &&
              b.y < r.y + r.h + 2 &&
              b.y + b.h > r.y - 2,
          )
        )
          continue;
        target = anchor;
        break choose;
      }
    }
  }
  return { w, full, edge, top, body, target, tapFront };
}
const initialFolioLayout = folioLayout(1e3);
const folioTapMaximumWidth = 809;
const mailSceneCss = `
.sf-mail-scene{--sf-front-height:410px;--sf-max-travel:clamp(170px,22cqw,275px);--sf-min-travel:144px;--sf-edge:clamp(44px,4.6cqw,57px);--sf-roof:clamp(18px,3.1cqw,46px);--sf-narrow:0;--sf-tap:0;
    --sf-travel:clamp(var(--sf-min-travel),calc(100svh - var(--sf-front-height) - var(--sf-roof) - var(--sf-edge) - 2px),var(--sf-max-travel));
    --sf-stage:calc(var(--sf-travel) + var(--sf-edge) + var(--sf-roof));position:relative;width:100%;min-width:0;isolation:isolate;overflow-anchor:none}
@container signal-footer (max-width:650px){.sf-mail-scene{--sf-max-travel:clamp(116px,36cqw,160px);--sf-min-travel:94px;--sf-narrow:1}}
.sf-mail-stage{position:relative;width:100%;height:var(--sf-stage);pointer-events:none}
.sf-folio-roof{position:absolute;left:0;right:0;height:var(--sf-roof);overflow:hidden;background:linear-gradient(156deg,color-mix(in srgb,var(--sf-bg) 82%,white),var(--sf-bg))}
.sf-folio-roof::after{content:"";position:absolute;inset:0;background-image:var(--sf-fiber);opacity:.055;pointer-events:none}
.sf-folio-roof img{width:100%;height:100%;object-fit:cover;display:block}
.sf-folio-tap-front{position:absolute;inset:auto 0 0;height:var(--sf-edge);pointer-events:none}
@container signal-footer (max-width:${folioTapMaximumWidth}px){
    .sf-mail-scene{--sf-tap:1}
    .sf-folio-roof,.sf-folio-tap-front{pointer-events:auto;touch-action:pan-y pinch-zoom;cursor:pointer;-webkit-tap-highlight-color:transparent}
}
.sf-mail-scene>.sf-face{background:var(--sf-bg)}
.sf-mail-flight{position:absolute;top:0;left:0;width:100%;height:var(--sf-stage);z-index:3;overflow:visible;pointer-events:none;touch-action:none;-webkit-user-select:none;user-select:none}
.sf-mail-grip{fill:transparent;stroke:transparent;stroke-width:1;pointer-events:all;cursor:grab;touch-action:none;-webkit-tap-highlight-color:transparent}
.sf-mail-flight[data-held="true"] .sf-mail-grip{cursor:grabbing}
.sf-mail-grip:focus{outline:none}
.sf-mail-grip:focus-visible{stroke:var(--sf-enamel);stroke-dasharray:4 4;stroke-width:2}
.sf-mail-liner{pointer-events:all;cursor:pointer}
.sf-mail-liner:focus-visible{outline:none;stroke:white;stroke-width:2}
.sf-root .sf-mail-landing{display:block;position:absolute;z-index:4;cursor:pointer;border-radius:3px}
`;
function MailScene({
  labels,
  scene,
  stage,
  active,
  reduced,
  staticRender,
  startOpen,
  mark,
  note,
  liner,
  cover,
  insideLink,
  planeLink,
  children,
}) {
  const rid = React.useId(),
    id = "sf-folio-" + rid.replace(/[^a-zA-Z0-9_-]/g, "");
  const art = React.useRef(null),
    grip = React.useRef(null),
    front = React.useRef(null);
  const [layout, setLayout] = React.useState(initialFolioLayout),
    layoutRef = React.useRef(initialFolioLayout);
  const state = React.useRef({
    lid: startOpen ? 1 : 0,
    goal: startOpen ? 1 : 0,
    flight: startOpen ? 1 : 0,
    velocity: 0,
    latch: 0,
    drag: false,
    hover: false,
    cordX: 0,
    cordY: 0,
    cordVX: 0,
    cordVY: 0,
    lowerCord: folioCordSection(),
    upperCord: folioCordSection(),
    bend: stillFolioBend,
  });
  const [pose, setPose] = React.useState(() => ({
    lid: state.current.lid,
    flight: state.current.flight,
    held: false,
    cordX: 0,
    cordY: 0,
    bend: stillFolioBend,
  }));
  const paint = React.useCallback(() => {
    const s = state.current;
    const next = {
      lid: s.lid,
      flight: s.flight,
      held: s.drag,
      cordX: s.cordX,
      cordY: s.cordY,
      bend: s.bend,
    };
    setPose((prev) =>
      prev.lid === next.lid &&
      prev.flight === next.flight &&
      prev.held === next.held &&
      prev.cordX === next.cordX &&
      prev.cordY === next.cordY &&
      prev.bend === next.bend
        ? prev
        : next,
    );
  }, []);
  React.useEffect(() => {
    const v = startOpen ? 1 : 0;
    Object.assign(state.current, {
      lid: v,
      flight: v,
      goal: v,
      velocity: 0,
      latch: 0,
      drag: false,
      hover: false,
      cordX: 0,
      cordY: 0,
      cordVX: 0,
      cordVY: 0,
      lowerCord: folioCordSection(),
      upperCord: folioCordSection(),
      bend: stillFolioBend,
    });
    paint();
  }, [startOpen, paint]);
  React.useEffect(() => {
    const host = scene.current,
      face = front.current,
      bay = stage.current;
    const win = host?.ownerDocument.defaultView;
    if (!host || !face || !bay || !win || (!active && !staticRender)) return;
    const measure = () => {
      const bodyHeight = face.offsetHeight + "px";
      if (host.style.getPropertyValue("--sf-front-height") !== bodyHeight)
        host.style.setProperty("--sf-front-height", bodyHeight);
      const style = win.getComputedStyle(bay);
      const width = parseFloat(style.width) || face.clientWidth;
      const height = parseFloat(style.height);
      const next = folioLayout(
        Math.max(1, width),
        face,
        height,
        style.getPropertyValue("--sf-narrow").trim() === "1",
        style.getPropertyValue("--sf-tap").trim() === "1",
      );
      layoutRef.current = next;
      setLayout(next);
    };
    measure();
    if (!active) return;
    const observer = new ResizeObserver(measure); // The measured front is independent of the telescoping aperture above it.
    observer.observe(face);
    observer.observe(bay);
    face
      .querySelectorAll(
        ".sf-index,.sf-action,.sf-identity,.sf-info,.sf-navcol,.sf-place,.sf-wordbar",
      )
      .forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, [scene, stage, active, staticRender]);
  React.useEffect(() => {
    const handle = grip.current,
      svg = art.current,
      panel = stage.current;
    const win = svg?.ownerDocument.defaultView;
    if (!handle || !svg || !panel || !win || !active || staticRender) return;
    const s = state.current;
    let frame = 0,
      last = 0;
    const panelSurfaces = panel.querySelectorAll(
      ".sf-folio-roof,.sf-folio-tap-front",
    );
    let hand = null;
    let panelPress = null;
    let panelClick = false;
    function wake() {
      if (!frame) frame = win.requestAnimationFrame(tick);
    }
    function dragTarget(h) {
      const m = layoutRef.current;
      const dx = (h.clientX - h.x) * h.scale;
      const dy = (h.clientY - h.y) * h.scale;
      const stroke = Math.min(56, m.edge * 0.94);
      const downSlack = h.central ? m.edge * 0.13 : 0;
      const upSlack = h.central ? 4.2 : 0;
      const pointer = h.start * stroke + dy;
      h.asked = mailLimit(
        Math.max(
          pointer - downSlack,
          Math.min(pointer + upSlack, h.asked * stroke),
        ) / stroke,
      );
      const side = Math.min(25, m.edge * 0.42);
      const reach = dx + h.cordX,
        free = side * 0.48;
      h.tensionX = h.central
        ? Math.abs(reach) <= free
          ? reach
          : Math.sign(reach) *
            (free +
              (side - free) *
                Math.tanh((Math.abs(reach) - free) / (side - free)))
        : 0;
      const railTravel = Math.min(9, m.edge * 0.16) * (h.asked - h.start);
      h.tensionY = h.central
        ? Math.max(
            -4.5,
            Math.min(stroke + downSlack, h.cordY + dy - railTravel),
          )
        : 0;
    }
    function tick(now) {
      frame = 0;
      const dt = last
        ? Math.min(0.06, Math.max(0.001, (now - last) / 1e3))
        : 1 / 60;
      last = now;
      const m = layoutRef.current;
      if (hand?.moved) dragTarget(hand);
      let goal = hand ? hand.asked : s.goal;
      if (!hand && s.hover && goal === 0 && !reduced) goal = 2 / m.full;
      if (!hand && s.latch > 0) {
        s.latch = Math.max(0, s.latch - dt);
        if (s.latch > 0) goal = s.lid;
      }
      let planeGoal = s.flight;
      if (hand?.moved && hand.startFlight > 0) {
        // On a return stroke the paper and drawer follow the same hand.
        const remaining =
          planeEase(0.28, 0.97, hand.asked) /
          Math.max(1e-4, planeEase(0.28, 0.97, hand.start));
        planeGoal = hand.startFlight * Math.min(1, remaining);
      } else if (!hand) {
        if (s.goal < 1) planeGoal = 0;
        else if (s.lid > 0.84) planeGoal = 1;
      }
      if (reduced || hand?.moved) s.flight = planeGoal;
      else if (s.flight !== planeGoal) {
        // The last part of the physical stroke tensions the folded leaf.
        // Its release overlaps the drawer braking at the end of its rails.
        const endStroke = planeEase(0.84, 0.985, s.lid);
        const step =
          planeGoal > s.flight
            ? (dt * (0.27 + 0.73 * endStroke)) / 1.25
            : dt / 1.12;
        s.flight =
          planeGoal > s.flight
            ? Math.min(planeGoal, s.flight + step)
            : Math.max(planeGoal, s.flight - step);
      }
      const safeGoal = hand
        ? goal
        : Math.max(goal, 0.83 * planeEase(0, 0.96, s.flight));
      if (reduced) {
        s.lid = safeGoal;
        s.velocity = 0;
      } else if (hand?.moved) {
        const before = s.lid;
        s.lid += (safeGoal - before) * -Math.expm1(-235 * dt);
        if (Math.abs(s.lid - safeGoal) < 22e-5) s.lid = safeGoal;
        s.velocity +=
          (Math.max(-3.4, Math.min(3.4, (s.lid - before) / dt)) - s.velocity) *
          -Math.expm1(-32 * dt);
        if (s.lid === safeGoal && Math.abs(s.velocity) < 0.01) s.velocity = 0;
      } else {
        const k = goal > s.lid ? 15.8 : 17.2,
          decay = Math.exp(-k * dt),
          error = s.lid - safeGoal,
          speed = s.velocity + k * error;
        s.lid = mailLimit(safeGoal + (error + speed * dt) * decay);
        s.velocity = (s.velocity - k * speed * dt) * decay;
        if (
          Math.abs(s.lid - safeGoal) < 35e-5 &&
          Math.abs(s.velocity) < 0.009
        ) {
          s.lid = safeGoal;
          s.velocity = 0;
        }
      }
      const x = hand?.tensionX ?? 0;
      const y = hand?.tensionY ?? -2.2 * Math.tanh(s.velocity * 0.7);
      const lower = s.lowerCord,
        upper = s.upperCord;
      if (reduced) {
        s.cordX = x;
        s.cordY = y;
        s.cordVX = 0;
        s.cordVY = 0;
        lower.x = upper.x = x;
        lower.y = upper.y = y;
        lower.vx = lower.vy = upper.vx = upper.vy = 0;
        s.bend = stillFolioBend;
      } else {
        // Keep the grabbed point under the finger. On release its weight
        // makes a single soft return; motion farther up the loop arrives later.
        const [left, leftSpeed] = folioCordSpring(
          s.cordX,
          s.cordVX,
          x,
          dt,
          hand ? 160 : 24,
          hand ? 0.98 : 0.63,
        );
        const [drop, dropSpeed] = folioCordSpring(
          s.cordY,
          s.cordVY,
          y,
          dt,
          hand ? 165 : 28,
          hand ? 0.98 : 0.72,
        );
        s.cordX = left;
        s.cordVX = leftSpeed;
        s.cordY = drop;
        s.cordVY = dropSpeed;
        const load = Math.min(1, Math.max(0, s.cordY / (m.edge * 0.22)));
        const railSlip = 3.4 * Math.tanh((s.velocity * m.full) / 340);
        followFolioCord(
          lower,
          s.cordX,
          s.cordY - railSlip,
          dt,
          31 + 8 * load,
          0.67,
        );
        followFolioCord(
          upper,
          lower.x,
          lower.y - railSlip * 0.32,
          dt,
          33 + 7 * load,
          0.78,
        );
        const limit = m.edge * 0.16;
        const bend = (offset) => limit * Math.tanh(offset / limit);
        const lowerX = bend(lower.x - s.cordX),
          lowerY = bend(lower.y - s.cordY);
        const upperX = bend(upper.x - s.cordX),
          upperY = bend(upper.y - s.cordY);
        if (!lowerX && !lowerY && !upperX && !upperY) s.bend = stillFolioBend;
        else if (
          s.bend.lowerX !== lowerX ||
          s.bend.lowerY !== lowerY ||
          s.bend.upperX !== upperX ||
          s.bend.upperY !== upperY
        )
          s.bend = { lowerX, lowerY, upperX, upperY };
      }
      if (reduced && !hand && s.goal === 1) {
        s.lid = 1;
        s.flight = 1;
      }
      paint();
      if (
        s.latch > 0 ||
        s.lid !== safeGoal ||
        s.velocity !== 0 ||
        s.cordX !== x ||
        s.cordY !== y ||
        s.cordVX !== 0 ||
        s.cordVY !== 0 ||
        s.bend !== stillFolioBend ||
        lower.vx !== 0 ||
        lower.vy !== 0 ||
        upper.vx !== 0 ||
        upper.vy !== 0 ||
        s.flight !== planeGoal ||
        (!hand && s.goal === 1 && s.flight < 1)
      )
        wake();
      else last = 0;
    }
    function settle(goal, tug = false) {
      if (tug && !reduced) {
        s.cordVY += goal > s.lid ? 240 : -95;
        s.latch = 0.045;
      }
      s.goal = goal;
      wake();
    }
    function pressPanel(e) {
      panelClick = false;
      if (!hand && e.isPrimary && e.button === 0 && layoutRef.current.tapFront)
        panelPress = { id: e.pointerId, x: e.clientX, y: e.clientY };
    }
    function cancelPanel(e) {
      if (panelPress?.id === e.pointerId) panelPress = null;
    }
    function movePanel(e) {
      if (
        panelPress?.id === e.pointerId &&
        Math.hypot(e.clientX - panelPress.x, e.clientY - panelPress.y) > 9
      )
        panelPress = null;
    }
    function releasePanel(e) {
      movePanel(e);
      if (panelPress?.id !== e.pointerId) return;
      panelPress = null;
      panelClick = true;
    }
    function activatePanel() {
      if (panelClick && !hand && layoutRef.current.tapFront) {
        s.hover = false;
        settle(s.goal >= 0.5 ? 0 : 1, true);
      }
      panelClick = false;
    }
    function down(e) {
      if (hand || e.button !== 0 || !e.isPrimary) return;
      const m = layoutRef.current,
        bounds = svg.getBoundingClientRect(),
        scale = m.w / Math.max(1, bounds.width);
      const central =
        Math.abs((e.clientX - bounds.left) * scale - m.w / 2) <
        Math.min(103, m.w * 0.25);
      hand = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        clientX: e.clientX,
        clientY: e.clientY,
        scale,
        start: s.lid,
        startFlight: s.flight,
        asked: s.lid,
        home: s.goal >= 0.5 ? 1 : 0,
        moved: false,
        central,
        cordX: s.cordX,
        cordY: s.cordY,
        tensionX: s.cordX,
        tensionY: s.cordY,
      };
      s.drag = true;
      s.hover = false;
      s.velocity = 0;
      s.latch = 0;
      try {
        handle.setPointerCapture(e.pointerId);
      } catch {}
      paint();
    }
    function move(e) {
      if (!hand || e.pointerId !== hand.id) return;
      hand.clientX = e.clientX;
      hand.clientY = e.clientY;
      if (
        !hand.moved &&
        Math.hypot(e.clientX - hand.x, e.clientY - hand.y) <
          (e.pointerType === "touch" ? 8 : 2)
      )
        return;
      hand.moved = true;
      if (e.cancelable) e.preventDefault();
      wake();
    }
    function end(e, cancelled = false) {
      if (!hand || hand.id !== e.pointerId) return;
      const old = hand;
      if (!cancelled && old.moved) {
        old.clientX = e.clientX;
        old.clientY = e.clientY;
        dragTarget(old);
      }
      hand = null;
      s.drag = false;
      if (handle.hasPointerCapture(e.pointerId))
        handle.releasePointerCapture(e.pointerId);
      const projected = old.asked + s.velocity * 0.09;
      const crossed =
        old.home === 0
          ? old.asked >= 0.49 || (old.asked >= 0.19 && projected >= 0.49)
          : old.asked <= 0.56 || (old.asked <= 0.81 && projected <= 0.56);
      settle(
        cancelled
          ? old.home
          : !old.moved
            ? 1 - old.home
            : crossed
              ? 1 - old.home
              : old.home,
        !cancelled && !old.moved,
      );
      paint();
    }
    function up(e) {
      end(e);
    }
    function cancel(e) {
      end(e, true);
    }
    function enter(e) {
      if (
        !hand &&
        e.pointerType === "mouse" &&
        s.goal === 0 &&
        !layoutRef.current.tapFront
      ) {
        s.hover = true;
        wake();
      }
    }
    function leave() {
      s.hover = false;
      wake();
    }
    function key(e) {
      if (hand) {
        if (e.key !== "Escape") return;
        const pointerId = hand.id;
        hand = null;
        s.drag = false;
        s.velocity = 0;
        if (handle.hasPointerCapture(pointerId))
          handle.releasePointerCapture(pointerId);
        paint();
      }
      let goal;
      if (e.key === "Home" || e.key === "Escape") goal = 0;
      else if (e.key === "End") goal = 1;
      else if (e.key === "Enter" || e.key === " ") goal = s.goal >= 0.5 ? 0 : 1;
      else if (e.key === "ArrowUp" || e.key === "ArrowRight")
        goal = Math.min(1, Math.round((s.goal + 0.1) * 10) / 10);
      else if (e.key === "ArrowDown" || e.key === "ArrowLeft")
        goal = Math.max(0, Math.round((s.goal - 0.1) * 10) / 10);
      else return;
      e.preventDefault();
      s.hover = false;
      settle(goal, goal !== s.goal);
    }
    panel.addEventListener("pointerdown", pressPanel);
    panel.addEventListener("pointermove", movePanel);
    panel.addEventListener("pointerup", releasePanel);
    panel.addEventListener("pointercancel", cancelPanel);
    panel.addEventListener("pointerleave", cancelPanel);
    panelSurfaces.forEach((surface) =>
      surface.addEventListener("click", activatePanel),
    );
    handle.addEventListener("pointerdown", down);
    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", up);
    handle.addEventListener("pointercancel", cancel);
    handle.addEventListener("lostpointercapture", cancel);
    handle.addEventListener("pointerenter", enter);
    handle.addEventListener("pointerleave", leave);
    handle.addEventListener("keydown", key);
    wake();
    return () => {
      if (frame) win.cancelAnimationFrame(frame);
      panel.removeEventListener("pointerdown", pressPanel);
      panel.removeEventListener("pointermove", movePanel);
      panel.removeEventListener("pointerup", releasePanel);
      panel.removeEventListener("pointercancel", cancelPanel);
      panel.removeEventListener("pointerleave", cancelPanel);
      panelSurfaces.forEach((surface) =>
        surface.removeEventListener("click", activatePanel),
      );
      handle.removeEventListener("pointerdown", down);
      handle.removeEventListener("pointermove", move);
      handle.removeEventListener("pointerup", up);
      handle.removeEventListener("pointercancel", cancel);
      handle.removeEventListener("lostpointercapture", cancel);
      handle.removeEventListener("pointerenter", enter);
      handle.removeEventListener("pointerleave", leave);
      handle.removeEventListener("keydown", key);
      if (hand) {
        s.goal = hand.home;
        if (handle.hasPointerCapture(hand.id))
          handle.releasePointerCapture(hand.id);
      }
      s.drag = false;
      s.hover = false;
    };
  }, [active, reduced, staticRender, paint, startOpen, stage]);
  const p = pose.lid,
    t = pose.flight,
    { w, top: roofHeight, full, edge: closedEdge } = layout; // The rail yields a few pixels to the hand; the cover supplies the rest
  // of the opening travel. The bottom of the rail is also the footer datum.
  const depth = full * p,
    railDrop = Math.min(9, closedEdge * 0.16) * p;
  const faceY = roofHeight + full + closedEdge,
    edgeY = roofHeight + full + railDrop;
  const top = edgeY - depth,
    edge = closedEdge - railDrop;
  const localSeat = folioPlaneSeat(w, depth, p, full);
  const seat = { ...localSeat, y: top + localSeat.y };
  const target = { ...layout.target, y: faceY + layout.target.y }; // While resting on the carrier all folded faces translate rigidly. Keep their
  // geometry and filter extents in model space until the launch strip engages.
  const carried = t === 0 && p <= 0.63;
  const meshSeat = carried ? { ...seat, x: 0, y: 0 } : seat;
  const meshTarget = carried ? meshSeat : target;
  const load = carried ? 0 : p;
  const flightMesh = React.useMemo(
    () => dispatchPlaneMesh(dispatchPlanePose(meshSeat, meshTarget, t, load)),
    [
      meshSeat.x,
      meshSeat.y,
      meshSeat.length,
      meshSeat.angle,
      meshTarget.x,
      meshTarget.y,
      meshTarget.length,
      meshTarget.angle,
      t,
      load,
    ],
  );
  const landed = t === 1;
  const hit = React.useMemo(
    () => (landed ? dispatchLandingBounds(target) : null),
    [landed, target.x, target.y, target.length, target.angle],
  );
  const wingId = id + "-wing";
  const spring = React.useMemo(
    () =>
      /*#__PURE__*/ _jsx(FolioLaunchTongue, {
        id: wingId,
        seat: meshSeat,
        target: meshTarget,
        open: load,
        progress: t,
      }),
    [
      wingId,
      meshSeat.x,
      meshSeat.y,
      meshSeat.length,
      meshSeat.angle,
      meshTarget.x,
      meshTarget.y,
      meshTarget.length,
      meshTarget.angle,
      load,
      t,
    ],
  );
  const planeLayers = React.useMemo(
    () =>
      /*#__PURE__*/ _jsx(FolioFlightLayers, {
        id: id,
        seat: seat,
        target: target,
        progress: t,
        open: p,
        mesh: flightMesh,
        w: w,
        top: top,
        depth: depth,
        edge: edge,
        carried: carried,
      }),
    [
      id,
      flightMesh,
      p,
      t,
      w,
      top,
      depth,
      edge,
      carried,
      seat.x,
      seat.y,
      target.x,
      target.y,
    ],
  ); // The tongue is cut from the blue folder. A letter overlapping that folder
  // covers the incision, and all three objects receive the same under-lip light.
  const interior = React.useMemo(
    () =>
      /*#__PURE__*/ _jsx(FolioInterior, {
        id: id + "-well",
        w: w,
        depth: depth,
        fullDepth: full,
        open: p,
        mark: mark,
        note: note,
        artwork: liner,
        releaser: /*#__PURE__*/ _jsx("g", {
          transform: carried
            ? "translate(" + seat.x + " " + (seat.y - top) + ")"
            : "translate(0 " + -top + ")",
          children: spring,
        }),
      }),
    [
      id,
      w,
      depth,
      full,
      p,
      mark,
      note,
      liner,
      carried,
      seat.x,
      seat.y,
      top,
      spring,
    ],
  );
  const interiorHref = linkTarget(insideLink?.link),
    planeHref = linkTarget(planeLink?.link);
  const mouth = folioMouthPath(w, depth),
    rim = "translate(0 " + edgeY + ")";
  const phone = layout.tapFront,
    gripHalf = Math.min(56, w / 2);
  const gripPath = phone
    ? `M${w / 2 - gripHalf} 0h${2 * gripHalf}v${edge}h${-2 * gripHalf}Z`
    : folioGripPath(w, edge, p) +
      (state.current.hover && !pose.held && p < 0.07
        ? " M0 " + -depth + "H" + w + "V1H0Z"
        : "");
  return /*#__PURE__*/ _jsxs("div", {
    ref: scene,
    className: "sf-mail-scene",
    children: [
      /*#__PURE__*/ _jsxs("div", {
        ref: stage,
        className: "sf-mail-stage",
        children: [
          /*#__PURE__*/ _jsx("div", {
            className: "sf-folio-roof",
            style: { top: `calc(var(--sf-travel) * ${1 - p} + ${railDrop}px)` },
            "aria-hidden": "true",
            children:
              cover?.src &&
              /*#__PURE__*/ _jsx("img", {
                src: cover.src,
                srcSet: cover.srcSet,
                alt: "",
                sizes: "100vw",
              }),
          }),
          /*#__PURE__*/ _jsx("div", {
            className: "sf-folio-tap-front",
            style: { height: `calc(var(--sf-edge) - ${railDrop}px)` },
            "aria-hidden": "true",
          }),
        ],
      }),
      /*#__PURE__*/ _jsxs("svg", {
        ref: art,
        className: "sf-mail-flight",
        role: "group",
        "aria-label": labels.drawer,
        viewBox: "0 0 " + w + " " + faceY,
        preserveAspectRatio: "none",
        "data-flight": t.toFixed(4),
        "data-lid": p.toFixed(4),
        "data-held": pose.held,
        "data-cord-x": pose.cordX.toFixed(2),
        "data-cord-y": pose.cordY.toFixed(2),
        children: [
          /*#__PURE__*/ _jsx(DispatchGliderDefs, { id: wingId }),
          /*#__PURE__*/ _jsx("defs", {
            children: /*#__PURE__*/ _jsx("clipPath", {
              id: id + "-mouth",
              children: /*#__PURE__*/ _jsx("path", {
                d: mouth,
                transform: "translate(0 " + top + ")",
              }),
            }),
          }),
          depth > 0.015 &&
            /*#__PURE__*/ _jsx("g", {
              transform: "translate(0 " + top + ")",
              pointerEvents: "none",
              children: interior,
            }),
          /*#__PURE__*/ _jsx("g", {
            transform: rim,
            children: /*#__PURE__*/ _jsx(FolioEdge, {
              id: id + "-front",
              w: w,
              height: closedEdge,
              visibleHeight: edge,
              open: p,
              mark: mark,
              cordX: pose.cordX,
              cordY: pose.cordY,
              bend: pose.bend,
            }),
          }),
          depth > 0.015 && planeLayers,
          /*#__PURE__*/ _jsx("path", {
            ref: grip,
            transform: rim,
            className: "sf-mail-grip",
            d: gripPath,
            role: "slider",
            tabIndex: 0,
            "aria-label": labels.drawer,
            "aria-valuenow": Math.round(p * 100),
            "aria-valuetext":
              p === 0
                ? labels.closed
                : p === 1
                  ? labels.open
                  : Math.round(p * 100) + "%",
            "aria-valuemin": 0,
            "aria-valuemax": 100,
            "aria-orientation": "vertical",
            "aria-describedby": id + "-help",
          }),
          interiorHref &&
            p > 0.8 &&
            t > 0.95 &&
            /*#__PURE__*/ _jsx("g", {
              transform: "translate(0 " + top + ")",
              children: /*#__PURE__*/ _jsx("a", {
                className: "sf-mail-liner",
                href: interiorHref,
                "aria-label": insideLink?.label || "Studio proofs",
                target: insideLink?.newTab ? "_blank" : undefined,
                rel: insideLink?.newTab ? "noopener noreferrer" : undefined,
                children: /*#__PURE__*/ _jsx("path", {
                  d: mouth,
                  fill: "transparent",
                }),
              }),
            }),
          /*#__PURE__*/ _jsxs("desc", {
            id: id + "-help",
            children: [
              labels.help,
              note && p > 0.8 ? " " + note : "",
            ],
          }),
        ],
      }),
      /*#__PURE__*/ _jsx("div", {
        ref: front,
        className: "sf-face",
        children: children,
      }),
      planeHref &&
        hit &&
        /*#__PURE__*/ _jsx("a", {
          className: "sf-mail-landing",
          draggable: false,
          href: planeHref,
          "aria-label": planeLink?.label || "Paper glider",
          target: planeLink?.newTab ? "_blank" : undefined,
          rel: planeLink?.newTab ? "noopener noreferrer" : undefined,
          style: { left: hit.x, top: hit.y, width: hit.w, height: hit.h },
        }),
    ],
  });
}
const studioFooterCss = `
.sf-root {
    position:relative; isolation:isolate; container:signal-footer/inline-size; contain-intrinsic-inline-size:1000px;
    min-width:0; box-sizing:border-box; overflow-x:clip; overflow-y:visible; -webkit-font-smoothing:antialiased;
    font-family:Inter,"Helvetica Neue",Arial,sans-serif;
}
.sf-root *, .sf-root *::before, .sf-root *::after { box-sizing:border-box }
.sf-root a { color:inherit; text-decoration:none; -webkit-tap-highlight-color:transparent }
.sf-root a:focus-visible { outline:2px solid var(--sf-text); outline-offset:4px }
.sf-root p,.sf-root h3 { margin:0 }
.sf-face { position:relative; z-index:1; }
.sf-face-print {position:relative;width:100%}
.sf-frame,.sf-post { margin-inline:clamp(20px,6.3cqw,84px) }
.sf-index {
    display:grid; grid-template-columns:minmax(0,1.26fr) minmax(0,2.68fr); gap:clamp(26px,4.8cqw,82px);
    align-items:start; padding:var(--sf-pad,clamp(20px,2.2cqw,36px) 0 clamp(32px,3.85cqw,60px));
}
.sf-identity,.sf-navcol,.sf-place { min-width:0 }
.sf-brand-link,.sf-place { display:block }
.sf-intro { max-width:34ch; font-size:clamp(14px,1.24cqw,19px); letter-spacing:-.027em; line-height:1.4; color:var(--sf-text); white-space:pre-line; overflow-wrap:anywhere }
.sf-root .sf-action {
    display:inline-grid;place-items:center;position:relative;isolation:isolate;overflow:hidden;
    min-height:40px;max-width:100%;width:fit-content;margin-top:13px;padding:8px clamp(14px,1.27cqw,19px);
    border:1px solid #212124;border-radius:6px;background:#262629;color:#faf9f5;
    box-shadow:inset 0 1px 0 #ffffff17,0 1px 1px #1e1c1819;
    font-family:inherit;font-size:clamp(13px,1cqw,14.5px);font-weight:540;letter-spacing:-.022em;line-height:1.23;
    text-align:center;overflow-wrap:anywhere;vertical-align:top;-webkit-tap-highlight-color:transparent;
}
.sf-action::before {
    content:"";position:absolute;inset:-1px -14%;z-index:-1;
    background:#354bc2;background:oklch(from var(--sf-enamel,#354bc2) clamp(.23,l,.5) c h);
    border-right:1px solid #ffffff4d;transform:translateX(-112%) skewX(-12deg);pointer-events:none;
}
.sf-action-type {position:relative;display:grid;max-width:100%;min-width:0;overflow:hidden}
.sf-action-type>span {grid-area:1/1;min-width:0;padding:.08em 0;transform:translateY(0)}
.sf-action-type>span[aria-hidden] {transform:translateY(105%)}
.sf-root[data-motion="true"] .sf-action::before {transition:transform .43s cubic-bezier(.23,.78,.22,1)}
.sf-root[data-motion="true"] .sf-action-type>span {transition:transform .39s cubic-bezier(.34,.02,.17,1)}
.sf-root[data-motion="true"] .sf-action {transition:transform .16s ease-out,border-color .23s ease}
.sf-root a.sf-action:focus-visible {outline:2px solid var(--sf-text);outline-offset:3px}
.sf-root a.sf-action:is(:focus-visible,:active)::before {transform:translateX(0) skewX(-12deg)}
.sf-root[data-motion="true"] a.sf-action:focus-visible .sf-action-type>span:first-child {transform:translateY(-105%)}
.sf-root[data-motion="true"] a.sf-action:focus-visible .sf-action-type>span[aria-hidden] {transform:translateY(0)}
.sf-root a.sf-action:active {transform:translateY(1px)}
@media(hover:hover) and (pointer:fine) {
    .sf-root a.sf-action:hover::before {transform:translateX(0) skewX(-12deg)}
    .sf-root[data-motion="true"] a.sf-action:hover .sf-action-type>span:first-child {transform:translateY(-105%)}
    .sf-root[data-motion="true"] a.sf-action:hover .sf-action-type>span[aria-hidden] {transform:translateY(0)}
    .sf-root a.sf-action:hover {border-color:color-mix(in srgb,var(--sf-enamel) 73%,#202124)}
}
@media(forced-colors:active) {
    .sf-root .sf-action {background:ButtonFace;color:ButtonText;border:1px solid ButtonText}
}
.sf-info { display:grid; grid-template-columns:repeat(auto-fit,minmax(120px,1fr)); align-items:start; gap:clamp(13px,1.8cqw,36px) }
.sf-root .sf-headlabel { font:500 clamp(11px,.94cqw,14px)/1.38 Inter,"Helvetica Neue",Arial,sans-serif; letter-spacing:-.012em; color:var(--sf-muted); margin-bottom:9px; overflow-wrap:anywhere }
.sf-navcol { display:flex; flex-direction:column; align-items:flex-start }
.sf-navcol .sf-link,.sf-location { font-size:clamp(14px,1.15cqw,18px); line-height:1.45; letter-spacing:-.025em; overflow-wrap:anywhere }
.sf-navcol .sf-link { display:flex; align-items:center; width:100%; min-height:clamp(27px,2.08cqw,35px) }
.sf-location { padding-top:3px }
.sf-link-label { position:relative; display:inline-block; vertical-align:top; max-width:100%; overflow:hidden; overflow-wrap:anywhere }
.sf-navcol .sf-link-label { line-height:1.36 }
.sf-location .sf-link-label { display:block; min-height:1.45em }
.sf-link-label>span { display:block }
.sf-link-label>span[aria-hidden] { display:none; position:absolute; inset:0 0 auto; transform:translateY(100%); pointer-events:none }
.sf-root[data-motion="true"] a.sf-link .sf-link-label>span[aria-hidden] { display:block }
.sf-root[data-motion="true"] a.sf-link .sf-link-label>span { transition:transform .39s cubic-bezier(.18,.85,.25,1) }
.sf-root[data-motion="true"] a.sf-link:focus-visible .sf-link-label>span:first-child { transform:translateY(-100%) }
.sf-root[data-motion="true"] a.sf-link:focus-visible .sf-link-label>span[aria-hidden] { transform:translateY(0) }
.sf-root a.sf-link:active .sf-link-label>span, .sf-root[data-motion="false"] a.sf-link:focus-visible .sf-link-label>span {
    text-decoration:underline; text-underline-offset:.14em
}
@media(hover:hover) and (pointer:fine) {
    .sf-root[data-motion="true"] a.sf-link:hover .sf-link-label>span:first-child { transform:translateY(-100%) }
    .sf-root[data-motion="true"] a.sf-link:hover .sf-link-label>span[aria-hidden] { transform:translateY(0) }
    .sf-root[data-motion="false"] a.sf-link:hover .sf-link-label>span { text-decoration:underline; text-underline-offset:.14em }
}
.sf-wordbar { margin:0 clamp(12px,4cqw,58px); line-height:0 }
.sf-word-link { display:block; min-width:0; width:100%; -webkit-user-select:none; user-select:none; touch-action:pan-y pinch-zoom }
.sf-post { display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px 18px; padding:clamp(11px,1.25cqw,23px) 0 clamp(14px,1.55cqw,25px); color:var(--sf-muted); font-size:clamp(11px,.9cqw,14px); line-height:1.45 }
.sf-legal { display:flex; flex-wrap:wrap; gap:18px }
.sf-legal .sf-link { display:inline-flex; align-items:center; min-height:24px }
.sf-root[data-active="false"] *, .sf-root[data-active="false"] *::before,.sf-root[data-active="false"] *::after { transition-property:none!important }
.sf-post>.sf-link,.sf-legal,.sf-legal>.sf-link { min-width:0; max-width:100%; overflow-wrap:anywhere }
@container signal-footer (width < 1200px) {
    .sf-frame,.sf-post { margin-inline:clamp(20px,5cqw,60px) }
    .sf-index { grid-template-columns:minmax(0,1fr); gap:clamp(20px,3cqw,32px); padding:var(--sf-pad,clamp(15px,1.8cqw,22px) 0 clamp(20px,2.6cqw,32px)) }
    .sf-index>.sf-identity:empty,.sf-index>.sf-info:empty { display:none }
    .sf-brand-link { width:fit-content; max-width:100% }
    /* Keep a landing spot beside the button even when a translation wraps. */
    .sf-root .sf-action { max-width:calc(100% - min(20%, 76px)) }
    .sf-info { gap:clamp(15px,2.4cqw,28px) }
    .sf-navcol .sf-link { min-height:31px }
    .sf-location { padding-top:5px }
    .sf-post { padding:8px 0 12px; gap:4px 14px }
    .sf-post>.sf-link,.sf-legal .sf-link { display:inline-flex; align-items:center; min-height:28px }
    .sf-legal { gap:4px 14px }
    .sf-legal .sf-link { min-width:24px }
}
@container signal-footer (width < 700px) {
    .sf-info { grid-template-columns:repeat(2,minmax(0,1fr)); gap:17px clamp(16px,4cqw,26px) }
    .sf-info .sf-headlabel { margin-bottom:5px }
}
@container signal-footer (max-width:580px) {
    .sf-wordbar { margin:0 clamp(11px,3.4cqw,20px) }
}
@media (pointer:coarse) {
    @container signal-footer (min-width:1200px) {
        .sf-post>.sf-link,.sf-legal .sf-link { display:inline-flex; align-items:center; min-height:26px }
        .sf-legal .sf-link { min-width:24px }
    }
}
@media(prefers-reduced-motion:reduce){.sf-root *, .sf-root *::before,.sf-root *::after { transition-duration:0s!important }}
`;
/**
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 * @framerIntrinsicWidth 1000
 * @framerIntrinsicHeight 480
 * @framerDisableUnlink
 */ export default function ThreeDDrawerFooter({
  labels,
  word = "Counterform",
  letterText = folioDefaultNote,
  artwork,
  artworkLink,
  worktop,
  worktopLink,
  brandLink,
  drawerOpen = false,
  introduction = intro,
  actionLabel = "Project inquiries",
  contact = "",
  contactNewTab = false,
  links = navLinks,
  headings,
  location,
  bottomLinks = legalLinks,
  copyright = legal,
  copyrightLink,
  palette,
  bodyFont,
  innerSpacing,
  corners = "0px",
  motion = true,
  style,
}) {
  const root = React.useRef(null),
    poster = React.useRef(null),
    drawer = React.useRef(null);
  const canvas = false;
  const view = useFooterVisibility(root, poster, drawer, canvas, motion);
  const reduced = !motion || view.reduced || canvas;
  const scene = React.useRef(null);
  const name = word.trim() || "Counterform";
  const theme = { ...signatureColors, ...palette };
  const nav = Array.isArray(links)
    ? links.filter((item) => item?.label?.trim())
    : navLinks;
  const foot = Array.isArray(bottomLinks)
    ? bottomLinks.filter((item) => item?.label?.trim())
    : legalLinks;
  const visit = { ...place, ...location };
  return /*#__PURE__*/ _jsxs("footer", {
    ref: root,
    className: "sf-root",
    "aria-label": name,
    "data-active": String(view.active),
    "data-motion": String(view.active && !reduced),
    style: {
      ...bodyFont?.custom,
      color: theme.text,
      background: theme.ground,
      borderRadius: corners,
      "--sf-paper": "color-mix(in srgb,var(--sf-bg) 80%,#fdfbf6)",
      "--sf-fiber": "url(" + cutStockGrain + ")",
      "--sf-enamel": theme.enamel || signatureColors.enamel,
      "--sf-bg": theme.ground,
      "--sf-text": theme.text,
      "--sf-rule": "color-mix(in srgb,var(--sf-text) 30%,transparent)",
      "--sf-muted": "color-mix(in srgb,var(--sf-text) 71%,var(--sf-bg))",
      "--sf-pad": innerSpacing?.padding || undefined,
      ...style,
    },
    children: [
      /*#__PURE__*/ _jsx("style", {
        children: studioFooterCss + mailSceneCss + folioLetterFont,
      }),
      /*#__PURE__*/ _jsx(MailScene, {
        labels,
        scene: scene,
        stage: drawer,
        active: view.drawer,
        reduced: reduced,
        staticRender: canvas,
        startOpen: drawerOpen,
        note: (letterText ?? folioDefaultNote).trim(),
        mark: name,
        insideLink: worktopLink,
        liner: artwork?.src,
        cover: worktop,
        planeLink: artworkLink,
        children: /*#__PURE__*/ _jsxs("div", {
          className: "sf-face-print",
          children: [
            /*#__PURE__*/ _jsxs("div", {
              className: "sf-index sf-frame",
              children: [
                /*#__PURE__*/ _jsxs("div", {
                  className: "sf-identity",
                  children: [
                    introduction &&
                      /*#__PURE__*/ _jsx(FooterDestination, {
                        item: brandLink,
                        kind: "sf-brand-link",
                        block: true,
                        children: /*#__PURE__*/ _jsx("p", {
                          className: "sf-intro",
                          children: introduction,
                        }),
                      }),
                    actionLabel &&
                      /*#__PURE__*/ _jsx(FooterDestination, {
                        item: {
                          label: actionLabel,
                          link: contact,
                          newTab: contactNewTab,
                        },
                        kind: "sf-action",
                        accessibleName: actionLabel,
                        children: /*#__PURE__*/ _jsxs("span", {
                          className: "sf-action-type",
                          children: [
                            /*#__PURE__*/ _jsx("span", {
                              children: actionLabel,
                            }),
                            /*#__PURE__*/ _jsx("span", {
                              "aria-hidden": "true",
                              children: actionLabel,
                            }),
                          ],
                        }),
                      }),
                  ],
                }),
                /*#__PURE__*/ _jsxs("div", {
                  className: "sf-info",
                  children: [
                    groups.map((group) => {
                      const items = nav.filter(
                        (item) => (item.group || "studio") === group,
                      );
                      if (!items.length) return null;
                      const title = headings?.[group] ?? navigationNames[group];
                      return /*#__PURE__*/ _jsxs(
                        "nav",
                        {
                          className: "sf-navcol",
                          "aria-label": title || navigationNames[group],
                          children: [
                            title &&
                              /*#__PURE__*/ _jsx("h3", {
                                className: "sf-headlabel",
                                children: title,
                              }),
                            items.map((item, i) =>
                              /*#__PURE__*/ _jsx(
                                FooterDestination,
                                { item: item },
                                i,
                              ),
                            ),
                          ],
                        },
                        group,
                      );
                    }),
                    visit.detail &&
                      /*#__PURE__*/ _jsxs(FooterDestination, {
                        item: location,
                        kind: "sf-place",
                        block: true,
                        children: [
                          visit.heading &&
                            /*#__PURE__*/ _jsx("h3", {
                              className: "sf-headlabel",
                              children: visit.heading,
                            }),
                          /*#__PURE__*/ _jsx("p", {
                            className: "sf-location",
                            children: visit.detail
                              .split(/\r\n|\r|\n/)
                              .map((line, i) =>
                                /*#__PURE__*/ _jsx(
                                  RollingLabel,
                                  { text: line },
                                  i,
                                ),
                              ),
                          }),
                        ],
                      }),
                  ],
                }),
              ],
            }),
            /*#__PURE__*/ _jsx("div", {
              ref: poster,
              className: "sf-wordbar",
              "data-active": String(view.poster),
              children: /*#__PURE__*/ _jsx(FooterDestination, {
                item: brandLink,
                kind: "sf-word-link sf-art-link",
                accessibleName: name,
                block: true,
                children: /*#__PURE__*/ _jsx(ReliefWord, {
                  word: name,
                  active: view.poster,
                  reduced: reduced,
                  paper: theme.ground,
                  ink: theme.tiles,
                }),
              }),
            }),
            (copyright || foot.length > 0) &&
              /*#__PURE__*/ _jsxs("div", {
                className: "sf-post",
                children: [
                  copyright &&
                    /*#__PURE__*/ _jsx(FooterDestination, {
                      item: copyrightLink ?? brandLink,
                      children: copyright
                        .split("{year}")
                        .join(String(new Date().getUTCFullYear()))
                        .split("{brand}")
                        .join(name),
                    }),
                  /*#__PURE__*/ _jsx("div", {
                    className: "sf-legal",
                    children: foot.map((item, i) =>
                      /*#__PURE__*/ _jsx(FooterDestination, { item: item }, i),
                    ),
                  }),
                ],
              }),
          ],
        }),
      }),
    ],
  });
}
ThreeDDrawerFooter.displayName = "3D Drawer Footer";

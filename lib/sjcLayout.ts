/**
 * ONE LAYOUT FOR EVERY SJC PAGE (Steven, 2026-12-26: "Each page looks like a different layout... as wide as the
 * navigation on laptops, we're not even using the same title sizes for the page title and the article title").
 *
 * This is the only place SJC's page width and title sizes are set. Rendered for SJC alone by publicSitePage
 * (globals.css is shared by every client site). `:not(#_#_#_)` lifts it over the older per-section rules, so a
 * new section cannot bring its own width or title size.
 *
 *   width          1248px, logo to last menu item
 *   page title     48px on its own · 36px beside a picture, video or call card (22px on a phone)
 *   section title  32px (22px on a phone, never bigger than the page title)
 *   one face       the brand heading font for titles, the same for text
 */
export const SJC_LAYOUT_CSS = `
main{--sjc-face:var(--font-ibm-plex),system-ui,sans-serif}
main *:not(#_#_#_):not([data-sjc-callfoot] *){font-family:var(--sjc-face)}
main :is(h1,h2,h1+p[style*="font-weight:700"],[data-sjc-callfoot] p):not(#_#_#_){text-wrap:balance!important}
@media (max-width:767px){
main h1:not(#_#_#_),main .space-y-3 h1+p[style*="font-weight:700"]:not(#_#_#_),main p[data-pod-line2]:not(#_#_#_){font-size:22px!important}
main h2:not(#_#_#_):not(.card h2):not([style*="font-size:20px"]):not([style*="font-size:21px"]):not([style*="font-size:25px"]){font-size:22px!important;line-height:1.25!important;font-weight:700!important}
}
@media (min-width:768px) and (max-width:1023px){
main h1:not(#_#_#_),main .space-y-3 h1+p[style*="font-weight:700"]:not(#_#_#_),main p[data-pod-line2]:not(#_#_#_){font-size:36px!important;line-height:1.2!important}
main h2:not(#_#_#_):not(.card h2):not([style*="font-size:20px"]):not([style*="font-size:21px"]):not([style*="font-size:25px"]){font-size:28px!important;line-height:1.25!important;font-weight:700!important}
}
@media (min-width:1024px){
main :is(.wrap,.container,section>.mx-auto.px-6):not(#_#_#_){max-width:1280px!important;padding-left:16px!important;padding-right:16px!important}
main section :is(.wrap p,.wrap .lede,.wrap ul,.wrap ol):not(#_#_#_),
main section[id^="lf"] :is(p,h2,ul,ol):not(#_#_#_){max-width:none!important}
main h1:not(#_#_#_){font-size:48px!important;line-height:1.15!important;font-weight:700!important}
main :is(.space-y-3,.grid,[data-sjc-fhl-split]) h1:not(#_#_#_),
main .space-y-3 h1+p[style*="font-weight:700"]:not(#_#_#_),
main p[data-pod-line2]:not(#_#_#_){font-size:36px!important;line-height:1.2!important;font-weight:700!important}
main h2:not(#_#_#_):not(.card h2):not([style*="font-size:20px"]):not([style*="font-size:21px"]):not([style*="font-size:25px"]){font-size:32px!important;line-height:1.25!important;font-weight:700!important}
main .grid>div:has([data-sjc-twin-col]):not(#_#_#_){justify-self:end!important;width:500px!important;max-width:500px!important;margin-right:0!important}
main #apply .wrap:not(#_#_#_){max-width:1280px!important}
main section .wrap [data-sjc-ownbg]:not(#_#_#_){max-width:none!important}
main #dbr-call .w:not(#_#_#_){max-width:1280px!important;padding-left:16px!important;padding-right:16px!important}
main [data-sjc-fhl-pill] strong:not([data-sjc-fhl-time]):not(#_#_#_){font-size:48px!important}
}
`;

# Audience research: devices, connections, readers

Collected 25 Nov 2026. Figures are from public sources and vary by measurement method; the design uses them as ranges, not exact values.

## Devices

- **Lebanon:** StatCounter 2026 snapshots put mobile at roughly **37–48% of web traffic** (desktop 52–62%), varying by month and metric. Academics skew to desktop at work, but conference links travel through WhatsApp, which opens on phones.
- **Arab region:** mobile is the majority: Saudi Arabia **60–72%**, Egypt **~67%** (StatCounter, mid-2026). Researchers from these countries will mostly meet the site on a phone.
- Common hardware: mid-range Android phones (360–412 px wide) and 1366 × 768 laptops on campus.

Design consequence: phone layout is primary; the submit action is one tap from anywhere (sticky bar); desktop gets the richer two-column hero.

## Connections and cost

- **Lebanon, mobile:** median download about **30 Mbps** (Ookla Speedtest Global Index 2025, via secondary sources); Alfa averaged ~43 Mbps (SpeedGeo, Apr 2025–Mar 2026). Browser-based tests report far lower real-world speeds (~3 Mbps median, SpeedOf.Me), which matches the experience of congested evenings.
- **Lebanon, fixed broadband:** median about **13 Mbps**, among the slowest in the region; power cuts push people onto mobile data.
- **Data cost:** Alfa and Touch prepaid bundles (2025) cost $3.50 for 1 GB, $9 for 7 GB, $14.50 for 22 GB: **$1.29–3.50 per GB** for the bundles most people buy. A 3 MB "modern" landing page costs a visitor about one cent per view on a small bundle; ours aims for 0.25 MB.

Design consequence: the [performance budget](../ux/performance-budget.md): ≤ 250 KB home at research time (the current figure is 300 KB, see the performance budget), no third-party requests, no preloader, no video, fonts subset per script.

## Readers

- From the kickoff meeting: most participants are **Arabic-literature and law academics, many of them judges**; many are not technical. They read Arabic first, French or English second.
- Age: senior faculty and judges are commonly 45–70. Presbyopia makes small, low-contrast text and small tap targets hard; long Arabic text in display (Kufi) faces is tiring.
- Reading habits: printed calls for papers on notice boards, PDFs forwarded by email, links in WhatsApp groups.
- Trust: academics are targeted by fake-conference and journal phishing emails; a visible official domain and a plain, institutional tone matter.

Design consequences: 19 px Naskh body for Arabic, 18 px serif for Latin, 44–48 px targets, no motion, plain words, official-domain strip, a printable call for papers, a French CFP page.

## Sources

- StatCounter, platform market share, Lebanon / Saudi Arabia / Egypt (2026): https://gs.statcounter.com/platform-market-share/desktop-mobile/lebanon
- Internet Society Pulse, Lebanon: https://pulse.internetsociety.org/en/reports/lb/
- SpeedGeo, Lebanon: https://www.speedgeo.net/statistics/lebanon
- SpeedOf.Me, Lebanon: https://speedof.me/internet-speed/lebanon
- Touch prepaid bundles press release (2025): https://www.touch.com.lb/autoforms/portal/touch/about-touch/media-center/press-releases/newprepaidmobileinternetbundles
- Alfa mobile internet bundles: https://www.alfa.com.lb/en/prepaid/services/mb
- This Is Beirut, "Mobile plans: when better deals end up costing more": https://thisisbeirut.com.lb/articles/1324362/mobile-plans-when-better-deals-end-up-costing-more
- Kickoff meeting transcript, 19 Nov 2026 (internal)

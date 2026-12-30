# Responsive portfolio review

Scope: six demo roles, public landing/role selection, all role routes including
the official's selected-resident detail and unavailable account-creation route.
Test widths: 1440, 1024, 768, 390 and 320 CSS pixels. The isolated browser suite
checks document overflow, controls escaping the viewport (except deliberate
scroll containers), explained disabled buttons and tab interaction. Screenshots
are retained by CI for desktop and phone widths.

The first real Chromium route sweep (150 role/width combinations) found a
320px association contract header that exceeded the viewport. The contract
header now places action controls below the title on narrow screens.
Visual review also found the wrapping account name, clipped centered statistics
tabs, oversized nested headings, a two-line divider caption, an empty phone
field, excessive chart spacing and address action layout. These are addressed
by the responsive styles and compact labels.

Disabled controls retain native disabled semantics; their wrapper provides a
keyboard/touch/hover-accessible explanation. Selection and loading restrictions
have specific reasons, and the isolated sandbox confirmation dialog explains
missing values. Hidden legacy write forms remain restricted as before.

The demo history is deliberately synthetic. The additional seed contains
7,095 readings; the rolling report only shifts reserved fixture IDs relative
to the original synthetic anchor, never writes to the database. Existing
sandbox slots must be replaced with consistently provisioned snapshots to gain
the extra readings; see DEPLOYMENT.md.

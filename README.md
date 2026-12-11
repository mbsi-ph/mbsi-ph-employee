# MBSI Profile Card

MBSI Profile Card is a digital business card for Millennium Business Services Inc. Each employee has a shareable URL that opens their photo, position, and contact details. Visitors can flip the responsive card to see MBSI’s office address, services, website, and social links.

The same employee URL works as a direct link and as the destination of a QR code. NFC cards can use that URL in a future rollout.

## Milestones

| Stage | Status | What it enables |
| --- | --- | --- |
| 1. URL-based profiles | Complete | Share a unique profile link for each employee. |
| 2. QR-based profiles | Current | Create an MBSI-branded QR card and export it as a PNG. Scanning the QR opens the employee’s profile. |
| 3. NFC-based profiles | Planned | Write the same public profile URL to an NFC tag so visitors can tap to open the card. |

## Local preview

1. Open the project folder in **Visual Studio Code** and start **Live Server** from the project root. [Live Server extension](https://marketplace.visualstudio.com/items?itemName=ritwickdey.liveserver)
2. Open [Jamie Cruz’s sample profile](http://127.0.0.1:5500/?profile=jamie-cruz). Use the port shown by Live Server if it differs from `5500`.
3. Click or tap the card background or use the flip button to view the company side. Email, phone, and social links open normally.

The base URL shows a branded prompt. A valid `?profile=` value opens an employee card.

## Maintain profile data

- Put one JSON file per employee in `Data/employees-data/`. The file name becomes the URL identifier. For example, `maria-santos.json` opens at `/?profile=maria-santos`. Use lowercase letters, numbers, hyphens, or underscores.
- Put employee photos in `assets/img/employees/` and enter the project-relative path in the `photo` field. A blank value uses the MBSI default avatar.
- Update the shared company name, logo, address, links, and service details in `Data/company-data/company.json`.
- Edit the shared MBSI palette in `assets/css/colors.css`.

Example employee record for `Data/employees-data/maria-santos.json`

```json
{
  "name": "Maria Santos",
  "position": "Client Services Specialist",
  "email": "maria.santos@example.com",
  "mobile": "",
  "trunk": "",
  "photo": ""
}
```

## Local Profile Generator

Open the [local Profile Generator](http://127.0.0.1:5500/dev/) from an existing copy of the `dev/` folder. It reads the employee records from Live Server and provides search and pagination.

1. In `dev/qr-config.js`, set `qrGeneratorEnabled` to `true` and leave one profile site URL active. The configuration includes examples for localhost, GitHub Pages, Vercel, and a custom domain.
2. Select an employee and choose a PNG size. Desktop exports at 1920 × 1080, tablet at 1440 × 1080, and mobile at 1080 × 1920.
3. Preview the card, use **Open profile** to check the destination, then select **Download PNG**.

Choose the public profile URL before exporting QR cards for other devices. The localhost setting is for testing on the computer running Live Server. The `dev/` folder is Git-ignored so the generator stays out of repository-based deployments.

## Deployment

The public card uses Vue 3, HTML, CSS, JavaScript, and local JSON files. It can be served directly by static hosting without a backend, build, or migration.

- **GitHub Pages** can publish from the repository root on your chosen branch. The included `.nojekyll` file lets Pages serve the static files directly. [GitHub Pages publishing settings](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- **Vercel** can serve the project root with the **Other** framework preset and a blank build command. [Vercel static deployment settings](https://vercel.com/docs/builds#skipping-the-build-step)

Before pushing, review the employee records and company links. A public static site serves the JSON and images directly, so include only employee details approved for public display. After publishing, open an employee profile on the public URL and scan a generated QR from a phone to confirm the destination.

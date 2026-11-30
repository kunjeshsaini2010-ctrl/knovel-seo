// Extra, hand-written content for high-demand tools. Other tools get a generic how-to + FAQ.
export function seoContent(name) {
  const m = name.match(/^(?:Compress|Resize) (Image|JPEG|PDF) to (\d+)(KB|MB)$/);
  if (!m) return null;
  const s = m[2] + ' ' + m[3];
  if (m[1] === 'PDF') {
    return {
      intro: `Need a PDF under ${s}? Choose your file and this tool rebuilds it until it fits ${s} or less. It works inside your browser, so the PDF is not uploaded anywhere. Note that pages are saved as images, so the text in the new PDF can no longer be selected or searched.`,
      hindi: `Hinglish mein: apni PDF chuno, "Run" dabao aur ${s} se chhoti PDF download kar lo. Jo size aapke form ya portal mein maanga gaya ho wahi target rakhna.`,
      faq: [
        [`How do I reduce a PDF to ${s}?`, 'Choose the PDF, press Run and download the result. The tool lowers the image quality and page resolution in steps until the size fits.'],
        ['Will the text stay selectable?', 'No. Pages become images, which is how the file gets much smaller. If you need selectable text, compress only when a portal requires it.'],
        ['Which size does my form need?', 'Forms and portals differ. Always check the instructions of the form you are filling and use the size they ask for.'],
      ],
    };
  }
  return {
    intro: `Need a photo or scan under ${s}? Choose your picture and this tool lowers its quality, and its dimensions if needed, until the file is ${s} or smaller. It works inside your browser, so your picture is not uploaded anywhere.`,
    hindi: `Hinglish mein: apni photo chuno, "Run" dabao aur ${s} se chhoti image download kar lo. Form mein jo size maanga gaya ho wahi target rakhna.`,
    faq: [
      [`How do I reduce an image to ${s}?`, 'Choose the image, press Run and download the result. The tool tries lower quality levels until the file fits.'],
      ['Will the quality drop?', 'A little. The tool lowers quality only as far as needed. Very large photos may also be shrunk in dimensions.'],
      ['Which size does my form need?', 'Forms and portals differ. Always check the instructions of the form you are filling and use the size they ask for.'],
    ],
  };
}

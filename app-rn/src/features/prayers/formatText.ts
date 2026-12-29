const MISSING = "<small>Elemento no encontrado, reportar a <a href='mailto:info@breviarium.es?subject=[Reporte] Error de contenido en Breviarium'>info@breviarium.es</a></small>";

const TITLE = (text: string) => `<span class="title-color">${text}</span>`;

const lineBreaks = (text: string) => text.split('\n\n').join('<br /><br />').split('\n').join('<br />');

export const formatItalic = (text: string, preces = false) =>
  text.replaceAll(/_(.*?)_/g, preces ? '<br/>&nbsp;&nbsp;<i>$1</i>' : '<i>$1</i>');

const RUBRIC_HINTS = ['℣.', '℟.', 'Ant', 'fórmula', 'o bien:', 'se utiliza el himno de Laudes', 'o el de Vísperas'];

/** "$...$" marks rubrics; an unbalanced "$" colors every chunk that looks like a rubric. */
const colorDollarChunks = (text: string) =>
  text.split('$').map(chunk => RUBRIC_HINTS.some(hint => chunk.includes(hint)) ? TITLE(chunk) : chunk).join('');

export const formatText = (text: string | undefined): string => {
  if (!text) return MISSING;
  let result = text.replaceAll(/\$(.*?)\$/g, TITLE('$1'));
  if (result.includes('$')) result = colorDollarChunks(text);
  result = result
    .replaceAll('℟.', TITLE('℟.'))
    .replaceAll('℣.', TITLE('℣.'))
    .replaceAll('o bien este himno, que proviene de la liturgia latina:', TITLE('o bien este himno, que proviene de la liturgia latina:'));
  return lineBreaks(formatItalic(result));
};

export const formatPrayers = (text: string | undefined): string => (text ? lineBreaks(formatItalic(text, true)) : '');

const isPsalm = (title: string) => ['Sal', 'Lectura sálmica'].includes(title.split(' ', 1)[0]);

export const formatTextLecture = (text: string | undefined): string => {
  if (!text) return MISSING;
  const body = text.includes(' R.') ? text.split(' R.').join(TITLE(' ℟')) : text;
  return body.split('\n\n').join('<br /><br />')
    .split('C.').join(TITLE('&nbsp&nbspC.'))
    .split('S.').join(TITLE('&nbsp&nbspS.'))
    .split('+').join(`<b>${TITLE('&nbsp&nbsp+')}</b>`)
    .split('\n').join('<br />');
};

export const formatTitleLectures = (title: string): string => {
  const parts = title.includes('_') ? title.split('_') : title.split(':');
  if (isPsalm(title)) {
    return `<span class="title-color">${parts[0].replaceAll(':', '').split('[')[0]} <br /> ℟. ${parts[1]}</span>`;
  }
  return `<span class="title-color">${parts[0].replace('\n', '<br />').replace(/(\d):/, '$1').split('[')[0]} • ${parts[1]}</span>`;
};

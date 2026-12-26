const paths = {
  pencil: 'm4 16 13-13q1-1 2 0l2 2q1 1 0 2L8 20l-5 1 1-5Zm11-11 4 4M4 16l4 4',
  folder: 'M3 19V5q0-2 2-2h5l3 3h6q2 0 2 2v2M3 19l3-9h16l-3 10H3Z',
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9 9a3 3 0 0 1 6 0c0 2-3 2-3 4M12 17h.01',
  download:'M12 3v12m-5-5 5 5 5-5M3 15v4q0 2 2 2h14q2 0 2-2v-4',
  sliders:'M3 6h4m5 0h9M3 18h10m5 0h3M12 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Zm6 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z',
  reset:'M3 4v6h6M3 10a9 9 0 1 1 2 9',
  imageplus:'M12 4H5q-2 0-2 2v13q0 2 2 2h13q2 0 2-2v-7M3 17l5-5 5 5 3-3 4 4M16 6h7m-3.5-3.5v7M12.5 9a1 1 0 1 1-2 0 1 1 0 1 1 2 0Z',
  image:'M19 3H5Q3 3 3 5v14q0 2 2 2h14q2 0 2-2V5q0-2-2-2ZM3 18l9-9 9 9M9 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0Z',
  link:'M9 14a5 5 0 0 0 7 0l4-4a5 5 0 0 0-7-7l-2 2m4 5a5 5 0 0 0-7 0l-4 4a5 5 0 0 0 7 7l2-2',
  unlink:'M16 14l4-4a5 5 0 0 0-7-7l-2 2m-3 5-4 4a5 5 0 0 0 7 7l2-2M3 3l18 18',
  down:'m6 9 6 6 6-6', plus:'M5 12h14M12 5v14', minus:'M5 12h14',x:'M5 5l14 14M19 5 5 19',
  bead:'M21 9a9 6 0 1 1-18 0 9 6 0 1 1 18 0Zm0 0v6a9 6 0 1 1-18 0V9m12 0a3 2 0 1 1-6 0 3 2 0 1 1 6 0Z',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  undo:'M4 10h10a7 7 0 0 1 7 7v2M9 5l-5 5 5 5',
  redo:'M20 10H10a7 7 0 0 0-7 7v2m12-14 5 5-5 5',
  expand:'M9 3H3v6m12-6h6v6m0 6v6h-6m-6 0H3v-6',
  shrink:'M3 9h6V3m6 0v6h6m0 6h-6v6m-6 0v-6H3',
  fit:'M8 3H3v5m13-5h5v5m0 8v5h-5m-8 0H3v-5M8 8h8v8H8Z',
  eraser:'m3 14 11-11q1-1 2 0l5 5q1 1 0 2L10 21H8l-5-5q-1-1 0-2ZM8 9l7 7m-5 5h11',
  dropper:'m9 7 8 8m-6-6 6-6a3 3 0 0 1 4 4l-6 6m-5-5-7 8v5h5l8-7',
  hand:'M7 13V6a1.7 1.7 0 0 1 3.4 0v5-7a1.7 1.7 0 0 1 3.4 0v7-5.5a1.7 1.7 0 0 1 3.4 0V12 8a1.7 1.7 0 0 1 3.4 0v6q0 8-7 8h-1q-4 0-6-3l-4-6a1.8 1.8 0 0 1 2.7-2.3Z',
  mirror:'M12 2v4m0 4v4m0 4v4M8 5v14l-6-2V7Zm8 0v14l6-2V7Z',
  layers:'m2 7 10-5 10 5-10 5Zm0 5 10 5 10-5M2 17l10 5 10-5',
  bulb:'M9 18c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 22h4',
  check:'m5 12 5 5L20 7',right:'m9 5 7 7-7 7', save:'M3 3h14l4 4v14H3ZM8 3v6h8V3M8 21v-8h8v8',
  poster:'M5 2h14v20H5zM8 6h8m-4 4v8m-4-4h8',
  video:'M4 3h16v18H4zM10 8l6 4-6 4Z',
  trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
};
function icon(id) {
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[id]+'"/></svg>';
}
document.querySelectorAll('[data-i]').forEach(i => {
  i.outerHTML = icon(i.dataset.i);
});
document.querySelectorAll('button[title]').forEach(b=>{
  if(!b.innerText.trim())b.setAttribute('aria-label',b.title);
});

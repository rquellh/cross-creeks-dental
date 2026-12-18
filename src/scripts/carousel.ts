import Flickity from 'flickity';

// Turns every [data-carousel] element into a Flickity carousel.
document.querySelectorAll<HTMLElement>('[data-carousel]').forEach((carousel) => {
  const flickity = new Flickity(carousel, {
    wrapAround: true,
    autoPlay: 8000,
    pageDots: true,
    prevNextButtons: false,
    cellAlign: 'center',
    draggable: true,
  });

  // Match every cell to the tallest one, for cells whose text length varies.
  if ('equalHeights' in carousel.dataset) {
    const cells = [...carousel.querySelectorAll<HTMLElement>('.carousel-cell')];
    const maxHeight = Math.max(...cells.map((cell) => cell.offsetHeight));
    if (maxHeight > 0) {
      cells.forEach((cell) => (cell.style.height = `${maxHeight}px`));
      flickity.resize();
    }
  }
});

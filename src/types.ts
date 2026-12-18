export interface Service {
  id: string;
  title: string;
  description: string;
  icon: string;
  image: string;
  items: Array<string>;
  link?: { href: string; label: string };
}

// width/height are the image's intrinsic size. They only give the browser the
// aspect ratio before the file loads; CSS (w-full h-full) sets the rendered size.
export interface SliderImage {
  src: string;
  width: number;
  height: number;
}

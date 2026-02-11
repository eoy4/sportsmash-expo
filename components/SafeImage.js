import { Image } from "react-native";


const SafeImage = ({ source, style, placeholderSize }) => {
placeholderSize = placeholderSize || 150;
  if ('uri' in source) {
    source.uri = source.uri || `https://via.placeholder.com/${placeholderSize}`;
  }
  return (
    <Image
      style={style}
      source={source}
    />
  );
}

export default SafeImage;
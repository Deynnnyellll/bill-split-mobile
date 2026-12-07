import Svg, { Path } from "react-native-svg";

export default function ArrowRight(props) {
    return (
    <Svg 
        xmlns="http://www.w3.org/2000/svg" 
        fill="none" 
        viewBox="0 0 24 24" 
        strokeWidth="3" 
        stroke={props.strokeColor ?? "currentColor"}
        width={props.width ?? 15}
        height={props.height ?? 15}
    >
        <Path stroke-linecap="round" stroke-linejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
    </Svg>
    )
}
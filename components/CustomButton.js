
import React from 'react';
import {TouchableOpacity, Text} from 'react-native';
import COLORS from '../colors';
import Ionicons from '@expo/vector-icons/Ionicons';
import Pressable from 'react-native/Libraries/Components/Pressable/Pressable';

const CustomButton = ({title,icon,iconposition,iconcolor,iconsize,style,marginVertical,backgroundcolor,onPress = () => {}}) => {
  const Button = () => {
   return  (<Pressable
    onPress={onPress}
    activeOpacity={0.7}
    style={[
      {
      borderRadius:22,
      height: 60,
      width: '100%',
      backgroundColor: backgroundcolor?backgroundcolor:COLORS.red,
      marginVertical: marginVertical ?marginVertical:20,
      justifyContent: 'center',
      alignItems: 'center'
    },style]}>
    <Text style={{color: COLORS.white,fontSize:12,fontWeight: 'bold',fontFamily: 'Gobold-Bold-Italic',color:'#FAE3C7',textTransform:'uppercase'}}>
      {title}
    </Text>
  </Pressable>);
  }
 

  const IconButton = () => {
    return (<TouchableOpacity
    onPress={onPress}
    activeOpacity={0.7}
    style={{
      borderRadius:22,
      height: 60,
      flexDirection:iconposition=='left'?'row-reverse':'row',
      width: '100%',
      backgroundColor: backgroundcolor?backgroundcolor:COLORS.darkblue,
      marginVertical: marginVertical ?marginVertical:20,
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal:20
    }}>
    <Text></Text>
    <Text style={{color: COLORS.white,    fontSize:12,fontWeight: 'bold'}}>
      {title}
    </Text>
    <Ionicons name={icon} size={iconsize} color={iconcolor}/>
  </TouchableOpacity>);
  }
  return icon? <IconButton/> : <Button/>;
};

export default CustomButton;
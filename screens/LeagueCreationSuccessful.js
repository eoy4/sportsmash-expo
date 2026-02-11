import { View, Text , SafeAreaView, TouchableOpacity, StyleSheet} from 'react-native'
import React, { useState } from 'react'
import COLORS from '../colors'
import Ionicons from '@expo/vector-icons/Ionicons';
import CustomButton from '../components/CustomButton';
import Input from '../components/Input';

export default function LeagueCreationSuccessful({navigation}) {
  const BackButton = () => {
        return (<View style={styles.header}>
          <TouchableOpacity style={{borderRadius:'50%',padding:13,borderWidth:0.2}} onPress={navigation.goBack}> 
         <Ionicons  name="arrow-back-outline" size={30} 
 color={COLORS.sand}  />
      </TouchableOpacity></View>);
  }
  return (
    <SafeAreaView style={{ flex: 1,paddingHorizontal:20}}>
        <BackButton />
        <View style={{flex:1,backgroundColor:COLORS.white}}>  
        </View>
        <View  style={{flex:1,margin:20,flexDirection:"column",justifyContent:'space-between'}}>
          <View style={{marginHorizontal:30}}>
            <Text style={{fontSize:28,fontWeight:'bold',textAlign:'center',marginTop:10}}>You're done!</Text>
            <Text style={{fontSize:28,fontWeight:'bold',textAlign:'center',marginTop:10}}>Your League is ready</Text>
            <Text style={{fontSize:12,color:COLORS.grey,textAlign:'center',marginTop:10}}>Happy fantasizing!</Text>
          </View>
          <CustomButton title={"Go to Dashboard"}  onPress={()=>{navigation.navigate('Home')}}  />
        </View>
    </SafeAreaView>    
  )

}

const styles = StyleSheet.create({
    header: {
      paddingTop: 20,
      flexDirection: 'row',
      alignItems: 'center',
      marginHorizontal: 20,
      justifyContent:"space-between"
    }
  });
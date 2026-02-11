import { View, Text,Image, StyleSheet } from 'react-native'
import React from 'react'
import { TouchableOpacity } from 'react-native-gesture-handler';
import COLORS from '../colors'
import Ionicons from '@expo/vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';
import LargeBoldText from '../components/LargeBoldText';
import CustomButton from '../components/CustomButton';
import Input from '../components/Input';
import SafeImage from '../components/SafeImage';

export default function JoinExistingLeague({navigation}) {
    const BackButton = () => {
        return (<View style={styles.header}>
          <TouchableOpacity style={{borderRadius:'50%',padding:13,borderWidth:0.2}} onPress={navigation.goBack}> 
         <Ionicons  name="arrow-back-outline" size={30} 
 color={COLORS.sand}  />
      </TouchableOpacity></View>);
    }
    const JoinLeagueButton = () => (
        <View  style={{flexDirection:"column",position:'absolute',bottom:5,width:'100%'}}>
        <CustomButton  backgroundcolor="#FF4848" iconposition="left" title={"Done"}  onPress={()=>{navigation.navigate('Home')}} />
      </View>);

    const LeagueLogo =  () => ( <SafeImage
      style={{width: 100,height: 100,borderRadius:'50%'}}
      source={{ uri: 'https://i.pinimg.com/originals/e1/04/ac/e104ac3ad81538e1875269e5fee12ae5.jpg'}}
      />);
    const UploadLeagueLogoContainer = () => (<View><Text style={{paddingTop:40,fontSize:18,fontWeight:'bold'}}>Choose an image</Text>
    <CustomButton title={"Upload Image"}  onPress={()=>{}} /></View>)
    const LeagueTitle = () => (<LargeBoldText text="Ray's awsome league" style={{marginTop:10}}/>);
    const CommissionerCard = () => (<><Text style={{paddingTop:40,fontSize:18,fontWeight:'bold'}}>Commissioner</Text>
    <View style={{height:96,width:'100%',borderColor:'#E8E8E8',padding:18,borderWidth:1,borderRadius:22,marginVertical:15,justifyContent:'center'}}>
    <View style={{flexDirection:"row",justifyContent:'space-between',alignItems:'center'}}>
           <View style={{flexDirection:'row'}}>
          <View style={{position:'relative'}}>
           <SafeImage
           style={{width: 60,height: 60,borderRadius:30}}
           source={{ uri: 'https://i.pinimg.com/originals/e1/04/ac/e104ac3ad81538e1875269e5fee12ae5.jpg'}}
           />
           </View>
                   <View style={{flexDirection:'column',justifyContent:'center',marginLeft:10}}>
                       <Text style={{color:COLORS.darkblue,fontSize:14,fontWeight:'500'}}>This guy</Text>
                   </View>
           </View>
    </View>
   </View></>);
   const UpcomingEventCard = () => (<><Text style={{paddingTop:10,fontSize:18,fontWeight:'bold'}}>First Event <Text style={{fontSize:14,fontWeight:'500'}}>(starts in 22 days)</Text></Text>
   <View style={{height:96,width:'100%',borderColor:'#E8E8E8',padding:18,borderWidth:1,borderRadius:22,marginVertical:15,justifyContent:'center'}}>
   <View style={{flexDirection:"row",justifyContent:'space-between',alignItems:'center'}}>
          <View style={{flexDirection:'row'}}>
         <View style={{position:'relative'}}>
          <View style={{width:55,height:55,borderRadius:6,justifyContent:'center',alignItems:'center',backgroundColor:'#F5F5F5'}}>
                <Text>HAW</Text>
          </View>
          </View>
                  <View style={{flexDirection:'column',justifyContent:'center',marginLeft:10}}>
                      <Text style={{color:COLORS.darkblue,fontSize:14,fontWeight:'500'}}>Billabong Pro Pipeline</Text>
                      <Text style={{color:'#888CA4',fontSize:12,fontWeight:'600',marginTop:5}}>Banzai Pipeline, Oahu, Hawaii</Text>
                      <Text style={{color:'#888CA4',fontSize:12,fontWeight:'600',marginTop:5}}>Jan 29 - Feb 10</Text>
                  </View>
          </View>
   </View>
  </View></>);
  const ManagersCountCard = () => (
    <View style={{flexDirection:'row',alignItems:'center',paddingTop:20}}>
            <View style={{width:35,height:35,backgroundColor:'#30C7A326',borderRadius:'50%',alignItems:'center',justifyContent:'center'}}>
                    <Ionicons  name="people" size={20}  color="#30C7A3"/>
            </View>
            <Text style={{fontWeight:'700',fontSize:18}}>  25 managers joined</Text>
    </View>
  );
  return (
    <SafeAreaView style={{ flex: 1,width:'100%'}}>
        <BackButton />
        <View style={{paddingHorizontal:20}}>
            <View style={{height:'96%',position:'relative'}}>
                <View style={{height:'10%'}}> 
                    <View style={{flexDirection:'column',alignItems:'center'}}>
                        <LeagueLogo />
                        <Text style={{fontWeight:'500',fontSize:24,marginTop:10}}>Join</Text>
                        <LeagueTitle />
                    </View> 
                    <Text style={{paddingTop:40,fontSize:18,fontWeight:'bold',marginBottom:10}}>Your Name</Text>
                    <Input
                        onChangeText={text => ''}
                        onFocus={() => {}}
                        placeholder="Your Name"
                        error={''}
                    />
                    <UploadLeagueLogoContainer />
                </View>
                <JoinLeagueButton />
            </View>
        </View>
    </SafeAreaView>
  );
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
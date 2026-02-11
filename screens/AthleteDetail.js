import { View, SafeAreaView, Text, StyleSheet, Image, TouchableOpacity , FlatList} from 'react-native'
import React from 'react'
import COLORS from '../colors';
import Ionicons from '@expo/vector-icons/Ionicons';
import SafeImage from '../components/SafeImage';

const AthleteDetail = ({navigation}) => {

  const BackButton = () => {
            return ( <View style={styles.header}><TouchableOpacity style={{borderRadius:'50%',padding:13,borderWidth:0.2}} onPress={navigation.goBack}> 
             <Ionicons  name="arrow-back-outline" size={30} 
 color={COLORS.sand}  />
        </TouchableOpacity></View>);
  }
  const athleteEventStats = [{event:'HAW',score:400},{event:'DAW',score:400},{event:'XAW',score:400},{event:'PAW',score:400},{event:'GAW',score:400},{event:'RAW',score:400},{event:'HAW',score:400}];
  const renderItem = ({item,index}) => {
    return (index==0?(<View style={{justifyContent:'space-between',alignItems:'center',flexDirection:'row',backgroundColor:"#111847",borderWidth:1,padding:10}}>
    <Text style={{color:"#fff",fontWeight:'bold'}}>Tournament</Text>
    <Text style={{color:"#fff",fontWeight:'bold'}}>Score</Text>
  </View>):<View style={{justifyContent:'space-between',alignItems:'center',flexDirection:'row',borderTopWidth:0.2,borderLeftWidth:0.2,borderRightWidth:0.2,padding:10}}>
      <Text>{item.event}</Text>
      <Text>{item.score}</Text>
    </View>);
  }
//  getAthleteScore = async () => {
//     //loop through all eventresults 
//     let score = 0;
//     const q = query(collection(db, "eventResults"));
//     const querySnapshot = await getDocs(q);
//     let eventScoreSum = 0;
//     for(const doc of querySnapshot.docs){
//       let eachEventResultScores = doc.data()?.scores;
//       eachEventResultScores;
//     }
//   }
  
  return (
    <SafeAreaView style={{ flex: 1,paddingHorizontal:20}}>
       <BackButton />
       <View style={{justifyContent:'center',alignItems:"center"}}>
       <SafeImage
                style={{width: 150,height: 150,borderRadius:'75'}}
                source={{ uri: 'https://i.pinimg.com/originals/e1/04/ac/e104ac3ad81538e1875269e5fee12ae5.jpg'}}
        />
        <Text style={{fontWeight:'700',fontSize:20}}>Brisa Hennessy</Text>
        <View style={{flexDirection:'row',marginTop:10}}>
            <SafeImage
                    style={{width: 26,height: 15}}
                    source={{ uri: 'https://i.pinimg.com/originals/e1/04/ac/e104ac3ad81538e1875269e5fee12ae5.jpg'}}
            />
            <Text>  Costa Rica</Text>
        </View>
        <View style={{flexDirection:'row',marginTop:20,width:250,justifyContent:'space-between'}}>
            <View style={{flexDirection:"row",justifyContent:"space-between",alignItems:'center',marginHorizontal:10}}>
              <View style={{borderRadius:'50%',width:35,height:35,backgroundColor:'#E1F1FF',justifyContent:'center',alignItems:'center'}}>
                  <Ionicons name="person-outline" size={16} color="#39A0FF" style={{padding:5}}/>
              </View>
              <View style={{flexDirection:'column',marginLeft:5}}>
              <Text style={{fontSize:12,fontWeight:'500',marginTop:6}}>Rank</Text>
              <Text style={{fontWeight:'700',fontSize:16}}>23</Text>
              </View>
            </View>
            <View style={{flexDirection:"row",justifyContent:"space-between",alignItems:'center',marginHorizontal:10}}>
              <View style={{borderRadius:'50%',width:35,height:35,backgroundColor:"#E0F7F1",justifyContent:'center',alignItems:'center'}}>
                  <Ionicons name="person-outline" size={16} color="#30C7A2" style={{padding:5}}/>
              </View>
              <View style={{flexDirection:'column',marginLeft:5}}>
              <Text style={{fontSize:12,fontWeight:'500',marginTop:6}}>Stance</Text>
              <Text style={{fontWeight:'700',fontSize:16}}>Regular</Text>
              </View>
            </View>
        </View>
          <View style={{borderWidth:2,borderColor:'#FF7448',borderRadius:11,padding:11,marginTop:20}}>
            <Text style={{fontWeight:'500'}}>
              You are using this athlete in {"\n"}
              <Text style={{fontWeight:'bold'}}>Hawaii Open </Text>and <Text  style={{fontWeight:'bold'}}>Koopa Beach Open </Text>
            </Text>
          </View>
          <View style={{marginTop:20,backgroundColor:"#FF7448",width:255,height:64,borderRadius:11,justifyContent:'center',alignItems:"center"}}>
            <Text style={{color:"#fff"}}>
                Season Score
            </Text>
            <Text style={{color:"#fff",fontWeight:'bold',fontSize:24}}>
                {getAthleteScore()}
            </Text>
          </View>
          <FlatList
                    style={{width:250,marginTop:20,borderTopLeftRadius:11,borderTopRightRadius:11,borderColor:'#E8E8E8'}}
                    data={athleteEventStats}
                    renderItem={renderItem}
                    showsVerticalScrollIndicator={false}
                    keyExtractor={(item, index) => index.toString()}
          />
        </View>
    </SafeAreaView>
  )
}

export default AthleteDetail

const styles = StyleSheet.create({
    header: {
      paddingTop: 20,
      flexDirection: 'row',
      alignItems: 'center',
      marginHorizontal: 20,
      justifyContent:"space-between"
    }
});
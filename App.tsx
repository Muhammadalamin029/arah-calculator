import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect, useMemo, useReducer } from 'react';
import { Pressable, StyleSheet, Text, useColorScheme, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

void SplashScreen.preventAutoHideAsync();

type Operator = '+' | '−' | '×' | '÷';
type State = { display: string; stored: number | null; operator: Operator | null; waiting: boolean; expression: string; lastOperator: Operator | null; lastOperand: number | null; error: boolean };
type Action = {type:'digit'; value:string}|{type:'dot'}|{type:'operator';value:Operator}|{type:'equals'}|{type:'clear'}|{type:'sign'}|{type:'percent'}|{type:'delete'};
const initial:State={display:'0',stored:null,operator:null,waiting:false,expression:'',lastOperator:null,lastOperand:null,error:false};
const format=(n:number)=>Number.isFinite(n)?String(Number(n.toPrecision(12))):'0';
function calculate(a:number,op:Operator,b:number){switch(op){case '+':return a+b;case '−':return a-b;case '×':return a*b;case '÷':return b===0?NaN:a/b;}}
function reducer(s:State,a:Action):State {
 if(a.type==='clear') return initial;
 if(a.type==='digit'){if(s.error||s.waiting)return {...initial,display:a.value};if(s.display.replace(/[-.]/g,'').length>=12)return s;return {...s,display:s.display==='0'?a.value:s.display==='-0'?'-'+a.value:s.display+a.value};}
 if(a.type==='dot'){if(s.error)return {...initial,display:'0.'};if(s.waiting)return {...s,display:'0.',waiting:false};return s.display.includes('.')?s:{...s,display:s.display+'.'};}
 if(a.type==='sign'){if(s.error)return s;if(s.waiting)return {...s,display:'-0',waiting:false};if(s.display==='0'||s.display==='0.')return s;return {...s,display:s.display.startsWith('-')?s.display.slice(1):'-'+s.display};}
 if(a.type==='percent'){if(s.error)return s;const n=Number(s.display);return {...s,display:format(s.stored!==null&&s.operator?(s.stored*n/100):n/100),waiting:false};}
 if(a.type==='delete'){if(s.error)return initial;if(s.waiting)return s;const v=s.display.slice(0,-1);return {...s,display:!v||v==='-'?'0':v};}
 if(a.type==='operator'){if(s.error)return s;const n=Number(s.display);if(s.waiting&&s.stored!==null)return {...s,operator:a.value,expression:format(s.stored)+' '+a.value};if(s.stored!==null&&s.operator){const result=calculate(s.stored,s.operator,n);if(!Number.isFinite(result))return {...initial,display:"Can't divide by zero",error:true};return {...s,display:format(result),stored:result,operator:a.value,waiting:true,expression:format(result)+' '+a.value};}return {...s,stored:n,operator:a.value,waiting:true,expression:format(n)+' '+a.value};}
 if(a.type==='equals'){if(s.error)return s;let op=s.operator??s.lastOperator;let b=s.operator?(s.waiting?Number(s.display):Number(s.display)):s.lastOperand;if(!op||b===null)return s;const left=s.operator?s.stored:Number(s.display);if(left===null)return s;const result=calculate(left,op,b);if(!Number.isFinite(result))return {...initial,display:"Can't divide by zero",error:true};return {...s,display:format(result),stored:null,operator:null,waiting:true,expression:format(left)+' '+op+' '+format(b)+' =',lastOperator:op,lastOperand:b};}
 return s;
}
const keys=[['AC','±','%','÷'],['7','8','9','×'],['4','5','6','−'],['1','2','3','+'],['0','.','⌫','=']];
const operators=['÷','×','−','+'];
export default function App(){
 const scheme=useColorScheme();const dark=scheme==='dark';
 const c=useMemo(()=>dark?{bg:'#0B1715',text:'#F4FAF8',muted:'#A6BDB7',digit:'#1A302C',utility:'#29443E',utilityText:'#E5F4EF',op:'#D8E9E4',opText:'#12352F',brand:'#2DD4BF',brandText:'#062B26'}:{bg:'#FFFFFF',text:'#102321',muted:'#647572',digit:'#F0F4F3',utility:'#DCE8E5',utilityText:'#163B36',op:'#E5EFED',opText:'#0F514B',brand:'#0F766E',brandText:'#FFFFFF'},[dark]);
 const [state,dispatch]=useReducer(reducer,initial);
 useEffect(()=>{void SplashScreen.hideAsync();void SystemUI.setBackgroundColorAsync(c.bg).catch(()=>undefined);},[c.bg]);
 const press=(k:string)=>{if(/^\d$/.test(k))dispatch({type:'digit',value:k});else if(k==='.')dispatch({type:'dot'});else if(k==='AC')dispatch({type:'clear'});else if(k==='±')dispatch({type:'sign'});else if(k==='%')dispatch({type:'percent'});else if(k==='⌫')dispatch({type:'delete'});else if(k==='=')dispatch({type:'equals'});else if(operators.includes(k))dispatch({type:'operator',value:k as Operator});};
 return <SafeAreaProvider><SafeAreaView style={[s.root,{backgroundColor:c.bg}]} edges={['top','bottom']}><StatusBar style={dark?'light':'dark'}/><View style={s.screen}>
 <View style={s.display}><Text style={[s.brand,{color:c.brand}]}>ARAH CALCULATOR</Text><Text numberOfLines={1} adjustsFontSizeToFit style={[s.expression,{color:c.muted}]}>{state.expression||' '}</Text><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.35} style={[s.result,{color:c.text}]}>{state.display}</Text></View>
 <View style={s.keypad}>{keys.map((row,i)=><View key={i} style={s.row}>{row.map(k=>{const utility=['AC','±','%','⌫'].includes(k);const op=operators.includes(k);const equal=k==='=';const active=op&&state.waiting&&state.operator===k;const bg=equal||active?c.brand:utility?c.utility:op?c.op:c.digit;const fg=equal||active?c.brandText:utility?c.utilityText:op?c.opText:c.text;return <Pressable key={k} onPress={()=>press(k)} accessibilityRole="button" accessibilityLabel={k} style={({pressed})=>[s.key,{backgroundColor:bg,opacity:pressed?.7:1}]}><Text style={[s.keyText,{color:fg}]}>{k}</Text></Pressable>})}</View>)}</View>
 </View></SafeAreaView></SafeAreaProvider>;
}
const s=StyleSheet.create({root:{flex:1},screen:{flex:1,justifyContent:'flex-end',paddingBottom:12},display:{flex:1,justifyContent:'flex-end',alignItems:'flex-end',paddingHorizontal:22,paddingBottom:22,minHeight:150},brand:{fontSize:12,fontWeight:'700',letterSpacing:3,marginBottom:14},expression:{fontSize:23,minHeight:32,textAlign:'right'},result:{fontSize:72,fontWeight:'300',textAlign:'right'},keypad:{gap:10,paddingHorizontal:16},row:{flexDirection:'row',gap:10},key:{flex:1,minHeight:66,borderRadius:16,alignItems:'center',justifyContent:'center'},keyText:{fontSize:30,fontWeight:'500'}});

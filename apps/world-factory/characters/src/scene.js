import * as T from 'three'
export function lights(s){
 const hemi=new T.HemisphereLight(0xfff8fa,0xb1ccfa,1.87),key=new T.DirectionalLight(0xffe2c7,2.14),rim=new T.DirectionalLight(0x99dfff,1.07)
 key.position.set(4,6,3);rim.position.set(-5,2,-6);s.add(hemi,key,rim)
}

# three.custom.min.js

نسخة مصغّرة من three.js 0.187.0 (رخصة MIT) تحوي فقط ما يستورده `js/game/rayan3d.js`.
عند استخدام صنف جديد من THREE يجب إضافته وإعادة البناء:

```bash
npm i --no-save three@0.187.0 esbuild
echo "export {BackSide,ACESFilmicToneMapping,BoxGeometry,BufferAttribute,BufferGeometry,CanvasTexture,CapsuleGeometry,CatmullRomCurve3,Color,ConeGeometry,CylinderGeometry,DirectionalLight,DoubleSide,ExtrudeGeometry,Float32BufferAttribute,Group,InstancedMesh,Matrix4,Mesh,MeshBasicMaterial,MeshPhysicalMaterial,MeshStandardMaterial,PCFShadowMap,PMREMGenerator,PerspectiveCamera,PlaneGeometry,Quaternion,RepeatWrapping,SRGBColorSpace,Scene,Shape,SphereGeometry,TorusGeometry,TubeGeometry,Vector3,WebGLRenderer} from 'three';" > entry.js
npx esbuild entry.js --bundle --minify --format=esm --legal-comments=inline --outfile=js/vendor/three/three.custom.min.js
rm entry.js
```

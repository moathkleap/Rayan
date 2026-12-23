# three.custom.min.js

نسخة مصغّرة من three.js 0.187.0 (رخصة MIT) تحوي فقط ما يستورده `js/game/rayan3d.js`.
عند استخدام صنف جديد من THREE يجب إضافته وإعادة البناء:

```bash
npm i --no-save three@0.187.0 esbuild
echo "export {Bone,BufferAttribute,BufferGeometry,CanvasTexture,DoubleSide,Euler,Group,MeshBasicMaterial,Object3D,PerspectiveCamera,Quaternion,SRGBColorSpace,Scene,Skeleton,SkinnedMesh,Vector3,WebGLRenderer} from 'three';" > entry.js
npx esbuild entry.js --bundle --minify --format=esm --legal-comments=inline --outfile=js/vendor/three/three.custom.min.js
rm entry.js
```

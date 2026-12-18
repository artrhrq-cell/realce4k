# LUTs Realce 4K para câmera Blackmagic

| Arquivo | Contraste | Cor | Quando usar |
|---|---|---|---|
| `Realce4K_Leve.cube` | 0,6 | ×1,10 | Cenas já contrastadas, pele, retrato |
| `Realce4K_Padrao.cube` | 1,0 | ×1,20 | Uso geral (o mesmo "Padrão" do app) |
| `Realce4K_Forte.cube` | 1,3 | ×1,30 | Cenas planas, nubladas, interiores |

- Formato: `.cube`, 3D, **33×33×33**, Rec.709 → Rec.709.
- Grave em **Rec.709 / Video (não Film, não Log, não BRAW Gen 5 sem conversão)**.
- Resolução: um LUT só mexe em cor, então funciona igual em 4K, 1080p ou qualquer outra. O 4K vem da gravação da câmera.

## O que está dentro (princípios do Realce 4K)
1. Curva de contraste que aprofunda os pretos (12% → ~7%) e comprime levemente os brilhos (85% → ~92%), com meios-tons intactos (50% → 50%).
2. Saturação por mistura com a luma Rec.709 (mesma fórmula do app).
3. Pretos e brancos puros preservados.

## O que um LUT não consegue fazer
Clareza (microcontraste), nitidez, detalhe fino e grão são filtros espaciais (olham os pixels vizinhos). Não cabem em LUT.
Na câmera, deixe a nitidez interna em um nível médio/baixo. Se quiser esses efeitos, passe o vídeo pelo app Realce 4K depois.

## Como usar
- **Blackmagic Camera (iPhone/iPad)**: coloque o `.cube` na pasta de LUTs pelo app Arquivos, depois Câmera → LUT.
- **Câmeras Pocket/URSA**: copie o `.cube` para a pasta `LUTs` do cartão/SSD, depois Menu → LUTs → Importar.
- Em geral o LUT vale para o monitor. Para gravar com o LUT, ative a opção de aplicar na gravação, se o modelo oferecer.
- DaVinci Resolve: Color → clique direito no nó → LUT.

`gerar-lut.js` regenera os arquivos (`node gerar-lut.js`).

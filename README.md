# Deadlock Cards

Cartas estilo FIFA para jogadores de Deadlock. Projeto 4fun gerenciado pelo Hagizao, sem afiliação com a Valve.

## Uso de IA

O código deste projeto foi desenvolvido com auxílio de IA. **A arte não**: ilustrações, logos e visuais das cartas são feitos por pessoas.

## Rodando local

```bash
npm install
cp .dev.vars.example .dev.vars
npm run db:migrate
npm run dev
```

Abre em `http://localhost:5173`. Para contribuir, veja o [CONTRIBUTING.md](CONTRIBUTING.md).

## Trocas

Entre em **Trocas** pelo menu da conta ou em **Propor troca** no perfil de outra pessoa. Informe o @, escolha uma carta sua e uma da outra coleção e confira a proposta. A primeira versão permite uma carta por uma carta, incluindo especiais e exclusivas ativas.

Quem recebe pode aceitar ou recusar; quem enviou pode cancelar. O prazo padrão é de 7 dias, com outra data opcional na proposta. As cartas continuam disponíveis até a aceitação, quando a posse é conferida e as duas são transferidas de uma vez. O histórico fica disponível aos participantes. Uma carta entregue pode sair novamente nos packs que a incluam.

Para começar pela carta, abra uma carta da coleção de outro perfil e clique em **Propor troca**. Destinatário e carta desejada já vêm selecionados. Quem recebe pode enviar uma **contraproposta**: a anterior é encerrada e os novos termos precisam ser aceitos pela outra pessoa.

Ao abrir uma carta na Coleção, marque **Quero esta carta** ou **Oferecer para troca**. As listas aparecem no perfil, e **Encontrar trocas** sugere combinações com interesses recíprocos. As marcas acompanham a posse: receber uma carta a remove dos desejos; entregar uma carta a remove das oferecidas. **Avisos** registra propostas, contrapropostas, resultados e vencimentos; o menu mostra os não lidos e atualiza enquanto o site está visível.

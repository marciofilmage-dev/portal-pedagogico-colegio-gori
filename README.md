# Banco de Atividades – Portal Pedagógico Colégio Gori

Módulo para cadastrar, localizar e imprimir atividades por etapa, ano/série, componente curricular, trimestre e conteúdo.

## Recursos
- Filtros por etapa, ano/série, componente, trimestre e texto.
- Cadastro de atividade com conteúdo, habilidade/objetivo, texto de apoio, questões e gabarito.
- Impressão da folha do estudante sem o gabarito.
- Organização alinhada ao Currículo da Rede Estadual Paranaense (CREP) e ao Referencial Curricular do Paraná.

## Componentes previstos
Ensino Fundamental – anos finais: Arte, Ciências, Educação Física, Geografia, História, Língua Inglesa, Língua Portuguesa, Matemática e Educação Digital e Computação/Programação e Robótica, conforme a matriz vigente; Ensino Religioso conforme oferta/matriz aplicável.
Ensino Médio: componentes da Formação Geral Básica e unidades/itinerários previstos na matriz curricular vigente do Paraná. A lista deve ser conferida com a matriz da escola para o ano letivo correspondente.

## Configuração
1. Crie um projeto em https://supabase.com.
2. Execute o arquivo supabase/schema.sql no SQL Editor.
3. Copie config.example.js para config.js e preencha URL e chave pública.
4. Para cadastrar atividades, o usuário precisa estar autenticado no Supabase. Configure Auth e restrinja criação/edição a profissionais autorizados antes de uso real.
5. Publique em GitHub Pages (Settings > Pages > Deploy from a branch > main > /(root)).

## Importante
O catálogo não deve ser tratado como currículo oficial pronto. Professores devem validar conteúdos e habilidades com o CREP, o Referencial Curricular do Paraná e a matriz curricular vigente. As atividades inseridas devem ser revisadas antes de disponibilizadas aos estudantes. Não insira dados pessoais de alunos neste módulo.

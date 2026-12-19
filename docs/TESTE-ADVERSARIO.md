# Teste adversário

Entradas hostis exercitadas: CSV com regime desconhecido, quantidade
fracionária ou negativa, formato errado e excesso de linhas; JSON
inválido, fora do schema e acima do teto; valores acima dos limites
de centavos e bp; texto arbitrário no fuzz nunca lança nem gera
crédito negativo. Renderer não confiável: main revalida com Zod.

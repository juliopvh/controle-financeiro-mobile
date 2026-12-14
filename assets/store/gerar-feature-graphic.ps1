# Gera o grafico de destaque (feature graphic) 1024x500 da Play Store.
# Uso: powershell -ExecutionPolicy Bypass -File .\assets\store\gerar-feature-graphic.ps1
# Requer apenas .NET (System.Drawing). Salva o PNG na mesma pasta.

Add-Type -AssemblyName System.Drawing

$Largura = 1024
$Altura = 500
$Saida = Join-Path $PSScriptRoot "feature-graphic-1024x500.png"

# Paleta do app (colors.js)
$CorFundo = [Drawing.Color]::FromArgb(255, 11, 9, 8)      # #0B0908
$CorCartao = [Drawing.Color]::FromArgb(255, 23, 18, 14)   # superficie escura
$CorBorda = [Drawing.Color]::FromArgb(255, 42, 33, 28)    # borda do cartao
$CorTexto = [Drawing.Color]::FromArgb(255, 250, 250, 249) # #FAFAF9
$CorSuave = [Drawing.Color]::FromArgb(255, 168, 162, 158) # #A8A29E
$CorAccent = [Drawing.Color]::FromArgb(255, 234, 88, 12)  # #EA580C
$CorReceita = [Drawing.Color]::FromArgb(255, 74, 222, 128) # #4ADE80
$CorDespesa = [Drawing.Color]::FromArgb(255, 248, 113, 113) # #F87171

function Novo-RetanguloArredondado {
    param([single]$X, [single]$Y, [single]$Largura, [single]$Altura, [single]$Raio)

    $caminho = New-Object Drawing.Drawing2D.GraphicsPath
    $d = $Raio * 2

    $caminho.AddArc($X, $Y, $d, $d, 180, 90)
    $caminho.AddArc(($X + $Largura - $d), $Y, $d, $d, 270, 90)
    $caminho.AddArc(($X + $Largura - $d), ($Y + $Altura - $d), $d, $d, 0, 90)
    $caminho.AddArc($X, ($Y + $Altura - $d), $d, $d, 90, 90)
    $caminho.CloseFigure()

    return $caminho
}

$imagem = New-Object Drawing.Bitmap($Largura, $Altura)
$g = [Drawing.Graphics]::FromImage($imagem)
$g.SmoothingMode = [Drawing.Drawing2D.SmoothingMode]::AntiAlias
$g.TextRenderingHint = [Drawing.Text.TextRenderingHint]::AntiAliasGridFit

# Fundo escuro
$g.Clear($CorFundo)

# Brilho radial laranja (marca) atras do cartao da direita
$brilho = New-Object Drawing.Drawing2D.GraphicsPath
$brilho.AddEllipse(420, -260, 900, 900)
$pincelBrilho = New-Object Drawing.Drawing2D.PathGradientBrush($brilho)
$pincelBrilho.CenterColor = [Drawing.Color]::FromArgb(70, 234, 88, 12)
$pincelBrilho.SurroundColors = @([Drawing.Color]::FromArgb(0, 234, 88, 12))
$g.FillPath($pincelBrilho, $brilho)

# Brilho suave no canto inferior esquerdo
$brilho2 = New-Object Drawing.Drawing2D.GraphicsPath
$brilho2.AddEllipse(-320, 320, 640, 640)
$pincelBrilho2 = New-Object Drawing.Drawing2D.PathGradientBrush($brilho2)
$pincelBrilho2.CenterColor = [Drawing.Color]::FromArgb(38, 234, 88, 12)
$pincelBrilho2.SurroundColors = @([Drawing.Color]::FromArgb(0, 234, 88, 12))
$g.FillPath($pincelBrilho2, $brilho2)

$fonteTitulo = New-Object Drawing.Font("Segoe UI", 64, [Drawing.FontStyle]::Bold)
$fonteSubtitulo = New-Object Drawing.Font("Segoe UI", 22, [Drawing.FontStyle]::Regular)
$fonteEtiqueta = New-Object Drawing.Font("Segoe UI", 15, [Drawing.FontStyle]::Bold)
$fonteChip = New-Object Drawing.Font("Segoe UI", 13, [Drawing.FontStyle]::Bold)
$fonteValor = New-Object Drawing.Font("Segoe UI", 30, [Drawing.FontStyle]::Bold)

# ---------- Lado esquerdo: nome e proposta ----------
$pill = Novo-RetanguloArredondado 64 118 296 38 19
$g.FillPath((New-Object Drawing.SolidBrush([Drawing.Color]::FromArgb(36, 234, 88, 12))), $pill)
$g.DrawPath((New-Object Drawing.Pen([Drawing.Color]::FromArgb(120, 234, 88, 12), 1)), $pill)
$g.DrawString("100% OFFLINE  •  SEM ANÚNCIOS", $fonteEtiqueta, (New-Object Drawing.SolidBrush($CorAccent)), 84, 126)

$g.DrawString("Meu Dinheiro", $fonteTitulo, (New-Object Drawing.SolidBrush($CorTexto)), 60, 176)
$g.DrawString("Gastos, receitas e orçamento do mês", $fonteSubtitulo, (New-Object Drawing.SolidBrush($CorSuave)), 64, 286)

# Chips de recursos
$chips = @("Biometria", "Esconder valores", "Backup .json")
$xChip = 64
foreach ($chip in $chips) {
    $larguraTexto = $g.MeasureString($chip, $fonteChip).Width
    $larguraChip = [Math]::Ceiling($larguraTexto) + 34
    $chipPath = Novo-RetanguloArredondado $xChip 348 $larguraChip 34 17
    $g.FillPath((New-Object Drawing.SolidBrush($CorCartao)), $chipPath)
    $g.DrawPath((New-Object Drawing.Pen($CorBorda, 1)), $chipPath)
    $g.DrawString($chip, $fonteChip, (New-Object Drawing.SolidBrush($CorTexto)), ($xChip + 17), 355)
    $xChip += $larguraChip + 12
}

# ---------- Lado direito: cartao de saldo ----------
$cartaoX = 648
$cartaoY = 96
$cartaoL = 312
$cartaoA = 300
$cartao = Novo-RetanguloArredondado $cartaoX $cartaoY $cartaoL $cartaoA 26
$g.FillPath((New-Object Drawing.SolidBrush($CorCartao)), $cartao)
$g.DrawPath((New-Object Drawing.Pen($CorBorda, 1.5)), $cartao)

$g.DrawString("Saldo do mês", $fonteEtiqueta, (New-Object Drawing.SolidBrush($CorSuave)), ($cartaoX + 28), ($cartaoY + 30))
$g.DrawString("R$ 2.430,00", $fonteValor, (New-Object Drawing.SolidBrush($CorTexto)), ($cartaoX + 28), ($cartaoY + 58))

# Barra: receitas
$g.FillEllipse((New-Object Drawing.SolidBrush($CorReceita)), ($cartaoX + 28), ($cartaoY + 130), 10, 10)
$g.DrawString("Receitas", $fonteChip, (New-Object Drawing.SolidBrush($CorSuave)), ($cartaoX + 46), ($cartaoY + 124))
$barraReceita = Novo-RetanguloArredondado ($cartaoX + 28) ($cartaoY + 156) 256 12 6
$g.FillPath((New-Object Drawing.SolidBrush($CorReceita)), $barraReceita)

# Barra: despesas
$g.FillEllipse((New-Object Drawing.SolidBrush($CorDespesa)), ($cartaoX + 28), ($cartaoY + 196), 10, 10)
$g.DrawString("Despesas", $fonteChip, (New-Object Drawing.SolidBrush($CorSuave)), ($cartaoX + 46), ($cartaoY + 190))
$barraDespesa = Novo-RetanguloArredondado ($cartaoX + 28) ($cartaoY + 222) 156 12 6
$g.FillPath((New-Object Drawing.SolidBrush($CorDespesa)), $barraDespesa)

# Rodape do cartao: progresso do orcamento
$g.DrawString("Orçamento de dezembro", $fonteChip, (New-Object Drawing.SolidBrush($CorSuave)), ($cartaoX + 28), ($cartaoY + 254))
$trilhaOrcamento = Novo-RetanguloArredondado ($cartaoX + 28) ($cartaoY + 254 + 26) 256 10 5
$g.FillPath((New-Object Drawing.SolidBrush($CorBorda)), $trilhaOrcamento)
$barraOrcamento = Novo-RetanguloArredondado ($cartaoX + 28) ($cartaoY + 254 + 26) 170 10 5
$g.FillPath((New-Object Drawing.SolidBrush($CorAccent)), $barraOrcamento)

$g.Dispose()
$imagem.Save($Saida, [Drawing.Imaging.ImageFormat]::Png)
$imagem.Dispose()

Write-Host "Gerado: $Saida ($Largura x $Altura)"

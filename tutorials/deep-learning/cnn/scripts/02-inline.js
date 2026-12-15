
/* Sections that moved out of this page: to cnn-architectures.html on 2026-11-02, and on 2026-11-03 the receptive field and dilation
   sections to cnn-receptive-fields.html, the MobileNet blocks to efficient-cnns.html and the EfficientNet block to efficientnet.html. Old links forward in one hop. */
(function () {
    var MAP = { 'architectures': ['cnn-architectures.html', 'alexnet'], 'specialized-convs': ['cnn-architectures.html', 'conv-1x1'],
        'alexnet': ['cnn-architectures.html', 'alexnet'], 'vgg': ['cnn-architectures.html', 'vgg'], 'depth-19': ['cnn-architectures.html', 'depth-19'],
        'inception': ['cnn-architectures.html', 'inception'], 'conv-1x1': ['cnn-architectures.html', 'conv-1x1'],
        'batch-norm': ['cnn-architectures.html', 'batch-norm'], 'batch-norm-race': ['cnn-architectures.html', 'batch-norm-race'],
        'resnet': ['cnn-architectures.html', 'resnet'],
        'mobilenet': ['efficient-cnns.html', 'mobilenet'], 'depthwise-separable': ['efficient-cnns.html', 'depthwise-separable'],
        'parameter-count': ['efficient-cnns.html', 'parameter-count'], 'efficientnet': ['efficientnet.html', 'efficientnet'],
        'temporal-modeling': ['cnn-receptive-fields.html', 'temporal-modeling'],
        'receptive-field': ['cnn-receptive-fields.html', 'receptive-field'], 'small-kernels': ['cnn-receptive-fields.html', 'small-kernels'],
        'stride-jump': ['cnn-receptive-fields.html', 'stride-jump'], 'stack-layers': ['cnn-receptive-fields.html', 'stack-layers'],
        'bell-curve': ['cnn-receptive-fields.html', 'bell-curve'], 'rf-window': ['cnn-receptive-fields.html', 'rf-window'],
        'dilation': ['cnn-receptive-fields.html', 'dilation'], 'dilated-stack': ['cnn-receptive-fields.html', 'dilated-stack'],
        'cnnRecEq': ['cnn-receptive-fields.html', 'cnnRecEq'], 'fig-rf-growth': ['cnn-receptive-fields.html', 'fig-rf-growth'],
        'fig-two-3x3': ['cnn-receptive-fields.html', 'fig-two-3x3'], 'archToy': ['cnn-receptive-fields.html', 'archToy'],
        'cnnBellEq': ['cnn-receptive-fields.html', 'cnnBellEq'], 'seeToy': ['cnn-receptive-fields.html', 'seeToy'],
        'rf-rows': ['cnn-receptive-fields.html', 'rf-rows'], 'cnnDilEq': ['cnn-receptive-fields.html', 'cnnDilEq'],
        'fig-dilation': ['cnn-receptive-fields.html', 'fig-dilation'], 'fig-gridding': ['cnn-receptive-fields.html', 'fig-gridding'],
        'fig-rf-300ms': ['cnn-receptive-fields.html', 'fig-rf-300ms'] };
    var h = decodeURIComponent((location.hash || '').slice(1));
    if (h && Object.prototype.hasOwnProperty.call(MAP, h)) location.replace(MAP[h][0] + '#' + MAP[h][1]);
})();

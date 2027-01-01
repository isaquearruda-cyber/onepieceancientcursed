using UnityEditor;
using UnityEditor.Build.Reporting;
using UnityEditor.Rendering;
using UnityEngine;
using System;
using System.IO;

public static class Construir {
    public static void Verificar() {
        foreach(string nome in new[]{"Cel","Mar","Rastro","Brisa"}){
            var shader=Resources.Load<Shader>("Shaders/"+nome);
            if(!shader)throw new Exception("Shader ausente "+nome);
            foreach(var m in ShaderUtil.GetShaderMessages(shader)){
                if(m.severity==ShaderCompilerMessageSeverity.Error)throw new Exception(nome+" "+m.line+": "+m.message);
            }
        }
        Debug.Log("MARE_URP_OK");
    }
    [MenuItem("Maré/Compilar para navegador")]
    public static void Web(){
        Verificar();
        PlayerSettings.WebGL.compressionFormat=WebGLCompressionFormat.Disabled;
        PlayerSettings.WebGL.decompressionFallback=false;
        PlayerSettings.WebGL.initialMemorySize=192;
        PlayerSettings.WebGL.exceptionSupport=WebGLExceptionSupport.ExplicitlyThrownExceptionsOnly;
        PlayerSettings.SetIl2CppCodeGeneration(UnityEditor.Build.NamedBuildTarget.WebGL,UnityEditor.Build.Il2CppCodeGeneration.OptimizeSize);
        // A prévia corrente pode continuar aberta enquanto outra versão é testada.
        var destino=Environment.GetEnvironmentVariable("MARE_PREVIA")=="1"?"Builds/Teste/Web":"Builds/Web";
        var report=BuildPipeline.BuildPlayer(new[]{"Assets/Scenes/Mare.unity"},destino,BuildTarget.WebGL,BuildOptions.None);
        if(report.summary.result!=BuildResult.Succeeded)throw new Exception("WebGL "+report.summary.result);
        Debug.Log("MARE_WEB_OK "+report.summary.totalSize);
    }
}

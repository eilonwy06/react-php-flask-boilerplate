<?php
define('FLASK_API_URL', getenv('FLASK_API_URL') ?: 'http://127.0.0.1:5000');
function cors_headers(){
  if(isset($_SERVER['HTTP_ORIGIN'])){ header('Access-Control-Allow-Origin: ' . $_SERVER['HTTP_ORIGIN']); }
  else { header('Access-Control-Allow-Origin: http://127.0.0.1:5173'); }
  header('Access-Control-Allow-Credentials: true');
  header('Access-Control-Allow-Headers: Content-Type, Authorization');
  header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
}
function forward_to_flask($path){
  cors_headers();
  if($_SERVER['REQUEST_METHOD']==='OPTIONS'){ http_response_code(204); exit; }
  $method=$_SERVER['REQUEST_METHOD'];
  $url = rtrim(FLASK_API_URL,'/').'/'.ltrim($path,'/');
  $headers = function_exists('getallheaders') ? getallheaders() : [];
  $outHeaders = [];
  foreach($headers as $k=>$v){ $lk=strtolower($k); if(in_array($lk,['authorization','content-type'])){ $outHeaders[] = $k.': '.$v; } }
  $ch=curl_init(); $qs=!empty($_SERVER['QUERY_STRING'])?('?'.$_SERVER['QUERY_STRING']):'';
  curl_setopt($ch,CURLOPT_URL,$url.$qs);
  curl_setopt($ch,CURLOPT_CUSTOMREQUEST,$method);
  curl_setopt($ch,CURLOPT_RETURNTRANSFER,true);
  curl_setopt($ch,CURLOPT_HTTPHEADER,$outHeaders);
  $input=file_get_contents('php://input');
  if($method!=='GET' && $method!=='HEAD'){ curl_setopt($ch,CURLOPT_POSTFIELDS',$input); }
  $response=curl_exec($ch);
  $status=curl_getinfo($ch,CURLINFO_HTTP_CODE);
  $ctype=curl_getinfo($ch,CURLINFO_CONTENT_TYPE) ?: 'application/json';
  curl_close($ch);
  http_response_code($status);
  header('Content-Type: '.$ctype);
  echo $response; exit;
}
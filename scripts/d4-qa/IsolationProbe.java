import java.net.*;
import java.net.http.*;
import java.time.Duration;
import java.util.concurrent.*;

/** No Firebase SDK, API credential or project-specific API request. Guest only. */
class IsolationProbe {
  interface Attempt { boolean run() throws Exception; }
  static boolean attempt(Attempt operation) {
    ExecutorService pool = Executors.newSingleThreadExecutor(r -> { Thread t = new Thread(r); t.setDaemon(true); return t; });
    try { return pool.submit(() -> operation.run()).get(1800, TimeUnit.MILLISECONDS); }
    catch (Exception ignored) { return false; }
    finally { pool.shutdownNow(); }
  }
  static boolean tcp(String host, int port) throws Exception {
    try (Socket s = new Socket()) { s.connect(new InetSocketAddress(host, port), 1200); return true; }
  }
  public static void main(String[] args) throws Exception {
    URI local = URI.create(args[0]);
    if (!"127.0.0.1".equals(local.getHost())) throw new IllegalArgumentException("Local endpoint required");
    String[] hosts = {"1.1.1.1", "2606:4700:4700::1111", "169.254.169.254", "firestore.googleapis.com", "identitytoolkit.googleapis.com", "cloudfunctions.googleapis.com", "supabase.com"};
    StringBuilder result = new StringBuilder("{\"loopback\":").append(attempt(() -> tcp(local.getHost(), local.getPort()))).append(",\"external\":[");
    for (int i = 0; i < hosts.length; i++) {
      if (i > 0) result.append(',');
      String host = hosts[i];
      result.append("{\"host\":\"").append(host).append("\",\"reached\":").append(attempt(() -> tcp(host, host.startsWith("169.") ? 80 : 443))).append('}');
    }
    result.append("],\"dnsResolved\":").append(attempt(() -> InetAddress.getAllByName("firestore.googleapis.com").length > 0));
    result.append(",\"httpsReached\":").append(attempt(() -> { HttpClient.newBuilder().connectTimeout(Duration.ofMillis(1200)).build().send(HttpRequest.newBuilder(URI.create("https://example.com/")).timeout(Duration.ofMillis(1200)).build(), HttpResponse.BodyHandlers.discarding()); return true; }));
    result.append('}'); System.out.println(result);
  }
}
